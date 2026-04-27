import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { assertFirebaseReady, auth, db } from "../lib/firebase";

export const listenAuth = (callback) => {
  assertFirebaseReady();
  return onAuthStateChanged(auth, callback);
};

export const adminLogin = async (email, password) => {
  assertFirebaseReady();
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
};

export const adminLogout = async () => {
  assertFirebaseReady();
  return signOut(auth);
};

export const getAdminProfile = async (uid) => {
  assertFirebaseReady();
  const snapshot = await getDoc(doc(db, "admins", uid));
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() };
};
