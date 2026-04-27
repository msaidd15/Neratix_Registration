import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { assertFirebaseReady, db } from "../lib/firebase";

const packagesCollection = () => {
  assertFirebaseReady();
  return collection(db, "packages");
};

export const getActivePackages = async () => {
  const q = query(packagesCollection(), where("isActive", "==", true));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => Number(a.price ?? 0) - Number(b.price ?? 0));
};

export const getAllPackages = async () => {
  const q = query(packagesCollection(), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};

export const getPackageById = async (id) => {
  assertFirebaseReady();
  const snapshot = await getDoc(doc(db, "packages", id));
  if (!snapshot.exists()) throw new Error("Paket tidak ditemukan.");
  return { id: snapshot.id, ...snapshot.data() };
};

export const createPackage = async (payload) =>
  addDoc(packagesCollection(), {
    name: payload.name,
    description: payload.description ?? "",
    price: Number(payload.price),
    isActive: payload.isActive ?? true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const updatePackage = async (id, payload) => {
  assertFirebaseReady();
  return updateDoc(
    doc(db, "packages", id),
    Object.fromEntries(
      Object.entries({
        name: payload.name,
        description: payload.description,
        price: payload.price !== undefined ? Number(payload.price) : undefined,
        isActive: payload.isActive,
        updatedAt: serverTimestamp(),
      }).filter(([, value]) => value !== undefined)
    )
  );
};

export const togglePackageActive = async (id, isActive) => {
  assertFirebaseReady();
  return updateDoc(doc(db, "packages", id), {
    isActive,
    updatedAt: serverTimestamp(),
  });
};

export const deletePackage = async (id) => {
  assertFirebaseReady();
  return deleteDoc(doc(db, "packages", id));
};
