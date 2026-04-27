import { collection, getCountFromServer, query, where } from "firebase/firestore";
import { assertFirebaseReady, db } from "../lib/firebase";
import { PAYMENT_STATUSES } from "../lib/constants";

export const getDashboardSummary = async () => {
  assertFirebaseReady();
  const packagesCount = await getCountFromServer(collection(db, "packages"));
  const vouchersCount = await getCountFromServer(collection(db, "vouchers"));
  const registrationsCount = await getCountFromServer(collection(db, "registrations"));
  const paidCount = await getCountFromServer(
    query(collection(db, "registrations"), where("paymentStatus", "==", PAYMENT_STATUSES.PAID))
  );
  const waitingCount = await getCountFromServer(
    query(
      collection(db, "registrations"),
      where("paymentStatus", "==", PAYMENT_STATUSES.WAITING_CONFIRMATION)
    )
  );

  return {
    totalPackages: packagesCount.data().count,
    totalVouchers: vouchersCount.data().count,
    totalRegistrations: registrationsCount.data().count,
    totalPaid: paidCount.data().count,
    totalWaitingConfirmation: waitingCount.data().count,
  };
};
