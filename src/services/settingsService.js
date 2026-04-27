import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { assertFirebaseReady, db } from "../lib/firebase";

const settingsRef = () => {
  assertFirebaseReady();
  return doc(db, "settings", "paymentInstructions");
};

export const getPaymentInstructions = async () => {
  const snapshot = await getDoc(settingsRef());
  if (!snapshot.exists()) {
    return {
      qrisImageUrl: "",
      qrisNotes: "",
      bankName: "",
      bankAccountNumber: "",
      bankAccountHolder: "",
      bankNotes: "",
    };
  }
  return snapshot.data();
};

export const upsertPaymentInstructions = async (payload) =>
  setDoc(
    settingsRef(),
    {
      ...payload,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
