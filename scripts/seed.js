import { initializeApp } from "firebase/app";
import { addDoc, collection, doc, getDocs, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { getFirestore } from "firebase/firestore";
import { samplePackages, sampleVouchers } from "../src/data/sampleData.js";

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

if (!firebaseConfig.projectId) {
  throw new Error("Missing Firebase env variables. Please set VITE_FIREBASE_* before seeding.");
}

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const upsertPackage = async (data) => {
  const existing = await getDocs(query(collection(db, "packages"), where("name", "==", data.name)));
  if (!existing.empty) return;

  await addDoc(collection(db, "packages"), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

const upsertVoucher = async (data, packageIds) => {
  const existing = await getDocs(query(collection(db, "vouchers"), where("code", "==", data.code)));
  if (!existing.empty) return;

  await addDoc(collection(db, "vouchers"), {
    ...data,
    packageIds,
    validFrom: new Date(data.validFrom),
    validUntil: new Date(data.validUntil),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

const run = async () => {
  for (const item of samplePackages) {
    await upsertPackage(item);
  }

  const packageDocs = await getDocs(collection(db, "packages"));
  const packageMap = new Map(packageDocs.docs.map((docItem) => [docItem.data().name, docItem.id]));
  const vipPackageId = packageMap.get("VIP");

  for (const voucher of sampleVouchers) {
    const packageIds = voucher.code === "VIP20" && vipPackageId ? [vipPackageId] : voucher.packageIds;
    await upsertVoucher(voucher, packageIds);
  }

  await setDoc(
    doc(db, "settings", "paymentInstructions"),
    {
      qrisImageUrl: "https://dummyimage.com/600x600/edf2f7/1a202c.png&text=QRIS+NERATIX",
      qrisNotes: "Scan QRIS lalu transfer sesuai nominal.",
      bankName: "BCA",
      bankAccountNumber: "1234567890",
      bankAccountHolder: "PT Neratix Indonesia",
      bankNotes: "Cantumkan nama peserta di berita transfer.",
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  if (process.env.ADMIN_UID) {
    await setDoc(
      doc(db, "admins", process.env.ADMIN_UID),
      {
        email: process.env.ADMIN_EMAIL ?? "admin@neratix.id",
        name: process.env.ADMIN_NAME ?? "Super Admin",
        isActive: true,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  console.log("Seed completed.");
};

run().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
