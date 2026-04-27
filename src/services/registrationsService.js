import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { assertFirebaseReady, db } from "../lib/firebase";
import { PAYMENT_STATUSES } from "../lib/constants";
import { getPackageById } from "./packagesService";
import { getVoucherByCode, validateVoucher } from "./vouchersService";

const registrationsCollection = () => {
  assertFirebaseReady();
  return collection(db, "registrations");
};

export const createRegistration = async ({ participant, packageId, voucherCode, paymentMethod }) => {
  assertFirebaseReady();
  const selectedPackage = await getPackageById(packageId);
  if (!selectedPackage.isActive) throw new Error("Paket sudah tidak aktif.");

  const voucher = voucherCode ? await getVoucherByCode(voucherCode.trim().toUpperCase()) : null;
  if (voucherCode?.trim() && !voucher) {
    throw new Error("Kode voucher tidak ditemukan.");
  }

  const registrationId = await runTransaction(db, async (transaction) => {
    const packageRef = doc(db, "packages", packageId);
    const packageSnapshot = await transaction.get(packageRef);
    if (!packageSnapshot.exists() || !packageSnapshot.data().isActive) {
      throw new Error("Paket tidak tersedia.");
    }

    let validatedVoucher = null;
    if (voucher) {
      const voucherSnapshot = await transaction.get(voucher.ref);
      if (!voucherSnapshot.exists()) {
        throw new Error("Voucher tidak ditemukan.");
      }

      validatedVoucher = validateVoucher({
        voucher: { id: voucherSnapshot.id, ...voucherSnapshot.data() },
        packageId,
        originalPrice: packageSnapshot.data().price,
      });
    }

    const registrationRef = doc(registrationsCollection());
    const originalPrice = packageSnapshot.data().price;
    const discountAmount = validatedVoucher?.discountAmount ?? 0;
    const finalPrice = validatedVoucher?.finalPrice ?? originalPrice;

    transaction.set(registrationRef, {
      participant: {
        fullName: participant.fullName,
        email: participant.email,
        phone: participant.phone,
      },
      package: {
        id: packageSnapshot.id,
        packageName: packageSnapshot.data().name,
        originalPrice,
      },
      voucher: validatedVoucher?.voucherSnapshot ?? null,
      originalPrice,
      discountAmount,
      finalPrice,
      paymentMethod,
      paymentStatus: PAYMENT_STATUSES.PENDING_PAYMENT,
      status: "ACTIVE",
      paymentProofUrl: null,
      paymentProofPath: null,
      paymentProofUploadedAt: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (voucher?.ref && validatedVoucher) {
      transaction.update(voucher.ref, {
        usedCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }

    return registrationRef.id;
  });

  return registrationId;
};

export const getRegistrationById = async (id) => {
  assertFirebaseReady();
  const snapshot = await getDoc(doc(db, "registrations", id));
  if (!snapshot.exists()) throw new Error("Data registrasi tidak ditemukan.");
  return { id: snapshot.id, ...snapshot.data() };
};

export const updateRegistrationPaymentMethod = async (id, paymentMethod) => {
  assertFirebaseReady();
  return updateDoc(doc(db, "registrations", id), {
    paymentMethod,
    updatedAt: serverTimestamp(),
  });
};

export const submitPaymentProof = async ({ registrationId, paymentProofUrl, paymentProofPath }) => {
  assertFirebaseReady();
  return updateDoc(doc(db, "registrations", registrationId), {
    paymentProofUrl,
    paymentProofPath,
    paymentProofUploadedAt: serverTimestamp(),
    paymentStatus: PAYMENT_STATUSES.WAITING_CONFIRMATION,
    updatedAt: serverTimestamp(),
  });
};

export const listRegistrations = async (paymentStatus = "ALL") => {
  assertFirebaseReady();
  const q =
    paymentStatus === "ALL"
      ? query(registrationsCollection(), orderBy("createdAt", "desc"))
      : query(
          registrationsCollection(),
          where("paymentStatus", "==", paymentStatus),
          orderBy("createdAt", "desc")
        );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};

export const approvePayment = async (id, adminUid) => {
  assertFirebaseReady();
  return updateDoc(doc(db, "registrations", id), {
    paymentStatus: PAYMENT_STATUSES.PAID,
    confirmedBy: adminUid,
    confirmedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const rejectPayment = async (id, adminUid, nextStatus = PAYMENT_STATUSES.FAILED) => {
  assertFirebaseReady();
  return updateDoc(doc(db, "registrations", id), {
    paymentStatus: nextStatus,
    rejectedBy: adminUid,
    rejectedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const deleteRegistration = async (id) => {
  assertFirebaseReady();
  await runTransaction(db, async (transaction) => {
    const registrationRef = doc(db, "registrations", id);
    const registrationSnapshot = await transaction.get(registrationRef);
    if (!registrationSnapshot.exists()) {
      throw new Error("Data registrasi tidak ditemukan.");
    }

    const voucherId = registrationSnapshot.data()?.voucher?.id;
    if (voucherId) {
      const voucherRef = doc(db, "vouchers", voucherId);
      const voucherSnapshot = await transaction.get(voucherRef);
      if (voucherSnapshot.exists() && Number(voucherSnapshot.data()?.usedCount ?? 0) > 0) {
        transaction.update(voucherRef, {
          usedCount: increment(-1),
          updatedAt: serverTimestamp(),
        });
      }
    }

    transaction.delete(registrationRef);
  });
};

export const expireOldRegistrations = async () => {
  assertFirebaseReady();
  const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
  const q = query(
    registrationsCollection(),
    where("paymentStatus", "==", PAYMENT_STATUSES.PENDING_PAYMENT),
    where("createdAt", "<", Timestamp.fromDate(twoDaysAgo))
  );
  const snapshot = await getDocs(q);
  await Promise.all(
    snapshot.docs.map((item) =>
      updateDoc(item.ref, {
        paymentStatus: PAYMENT_STATUSES.EXPIRED,
        updatedAt: serverTimestamp(),
      })
    )
  );
};
