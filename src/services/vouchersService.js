import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { assertFirebaseReady, db } from "../lib/firebase";
import { calculateDiscount } from "../utils/pricing";

const vouchersCollection = () => {
  assertFirebaseReady();
  return collection(db, "vouchers");
};

const isWithinDateRange = (now, validFrom, validUntil) => {
  const from = validFrom?.toDate ? validFrom.toDate() : validFrom;
  const until = validUntil?.toDate ? validUntil.toDate() : validUntil;
  if (from && now < from) return false;
  if (until && now > until) return false;
  return true;
};

export const getAllVouchers = async () => {
  const q = query(vouchersCollection(), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};

export const getVoucherByCode = async (code) => {
  const q = query(vouchersCollection(), where("code", "==", code.toUpperCase()));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const voucherDoc = snapshot.docs[0];
  return { id: voucherDoc.id, ref: doc(db, "vouchers", voucherDoc.id), ...voucherDoc.data() };
};

export const validateVoucher = ({ voucher, packageId, originalPrice }) => {
  if (!voucher) throw new Error("Kode voucher tidak ditemukan.");
  if (!voucher.isActive) throw new Error("Voucher tidak aktif.");

  const now = new Date();
  if (!isWithinDateRange(now, voucher.validFrom, voucher.validUntil)) {
    throw new Error("Voucher telah kadaluarsa");
  }

  if ((voucher.usedCount ?? 0) >= (voucher.quota ?? 0)) {
    throw new Error("Kuota voucher sudah habis.");
  }

  if (!voucher.appliesToAll && !(voucher.packageIds ?? []).includes(packageId)) {
    throw new Error("Voucher tidak berlaku untuk paket yang dipilih.");
  }

  const pricing = calculateDiscount({ originalPrice, voucher });
  return {
    ...pricing,
    voucherSnapshot: {
      id: voucher.id,
      code: voucher.code,
      type: voucher.type,
      value: voucher.value,
      maxDiscount: voucher.maxDiscount ?? null,
      appliesToAll: voucher.appliesToAll,
    },
  };
};

export const createVoucher = async (payload) =>
  addDoc(vouchersCollection(), {
    code: payload.code.toUpperCase(),
    isActive: payload.isActive ?? true,
    validFrom: new Date(payload.validFrom),
    validUntil: new Date(payload.validUntil),
    quota: Number(payload.quota),
    usedCount: Number(payload.usedCount ?? 0),
    type: payload.type,
    value: Number(payload.value),
    maxDiscount: payload.maxDiscount ? Number(payload.maxDiscount) : null,
    appliesToAll: payload.appliesToAll ?? false,
    packageIds: payload.packageIds ?? [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const updateVoucher = async (id, payload) => {
  assertFirebaseReady();
  return updateDoc(
    doc(db, "vouchers", id),
    Object.fromEntries(
      Object.entries({
        code: payload.code ? payload.code.toUpperCase() : undefined,
        isActive: payload.isActive,
        validFrom: payload.validFrom ? new Date(payload.validFrom) : undefined,
        validUntil: payload.validUntil ? new Date(payload.validUntil) : undefined,
        quota: payload.quota !== undefined ? Number(payload.quota) : undefined,
        usedCount: payload.usedCount !== undefined ? Number(payload.usedCount) : undefined,
        type: payload.type,
        value: payload.value !== undefined ? Number(payload.value) : undefined,
        maxDiscount:
          payload.maxDiscount !== undefined ? (payload.maxDiscount ? Number(payload.maxDiscount) : null) : undefined,
        appliesToAll: payload.appliesToAll,
        packageIds: payload.packageIds,
        updatedAt: serverTimestamp(),
      }).filter(([, value]) => value !== undefined)
    )
  );
};

export const toggleVoucherActive = async (id, isActive) => {
  assertFirebaseReady();
  return updateDoc(doc(db, "vouchers", id), {
    isActive,
    updatedAt: serverTimestamp(),
  });
};

export const deleteVoucher = async (id) => {
  assertFirebaseReady();
  return deleteDoc(doc(db, "vouchers", id));
};
