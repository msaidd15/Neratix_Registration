# Neratix Registration MVP

Production-ready MVP pendaftaran berbasis **React + Firebase** tanpa VPS, tanpa payment gateway.

## 1) Recommended Folder Structure

```text
.
├─ src/
│  ├─ components/
│  │  ├─ admin/
│  │  ├─ common/
│  │  ├─ layout/
│  │  └─ ui/
│  ├─ contexts/
│  ├─ data/
│  ├─ lib/
│  ├─ pages/
│  │  ├─ admin/
│  │  └─ public/
│  ├─ routes/
│  ├─ services/
│  ├─ utils/
│  ├─ App.jsx
│  └─ main.jsx
├─ scripts/
├─ firestore.rules
├─ storage.rules
├─ firebase.json
└─ .env.example
```

## 2) Firestore Collections (Data Model Proposal)

### `packages/{packageId}`
- `name: string`
- `description: string`
- `price: number`
- `isActive: boolean`
- `createdAt: timestamp`
- `updatedAt: timestamp`

### `vouchers/{voucherId}`
- `code: string` (uppercase)
- `isActive: boolean`
- `validFrom: timestamp`
- `validUntil: timestamp`
- `quota: number`
- `usedCount: number`
- `type: "FIXED" | "PERCENT"`
- `value: number`
- `maxDiscount: number | null`
- `appliesToAll: boolean`
- `packageIds: string[]`
- `createdAt: timestamp`
- `updatedAt: timestamp`

### `registrations/{registrationId}`
- `participant: { fullName, email, phone }`
- `package: { id, packageName, originalPrice }` (snapshot)
- `voucher: { id, code, type, value, maxDiscount, appliesToAll } | null` (snapshot)
- `originalPrice: number`
- `discountAmount: number`
- `finalPrice: number`
- `paymentMethod: "QRIS" | "BANK_TRANSFER"`
- `paymentStatus: "PENDING_PAYMENT" | "WAITING_CONFIRMATION" | "PAID" | "FAILED" | "EXPIRED"`
- `paymentProofUrl: string | null`
- `paymentProofPath: string | null`
- `paymentProofUploadedAt: timestamp | null`
- `createdAt: timestamp`
- `updatedAt: timestamp`

### `admins/{uid}`
- `name: string`
- `email: string`
- `isActive: boolean`
- `updatedAt: timestamp`

### `settings/paymentInstructions`
- `qrisImageUrl: string`
- `qrisNotes: string`
- `bankName: string`
- `bankAccountNumber: string`
- `bankAccountHolder: string`
- `bankNotes: string`
- `updatedAt: timestamp`

## 3) App Pages

Public pages:
- `/`
- `/checkout/:registrationId`
- `/success/:registrationId`

Admin pages:
- `/admin/login`
- `/admin/dashboard`
- `/admin/registrations`
- `/admin/registrations/:id`
- `/admin/packages`
- `/admin/vouchers`
- `/admin/settings`

## 4) Firebase Setup

1. Create Firebase project.
2. Enable:
   - Authentication (Email/Password)
   - Firestore
   - Storage
3. Copy `.env.example` to `.env` and fill all `VITE_FIREBASE_*` values.
4. Deploy rules:
   - Firestore: `firestore.rules`
   - Storage: `storage.rules`

## 5) Local Development Guide (Step-by-step)

1. Install dependencies:
   - `npm install`
2. Run development server:
   - `npm run dev`
3. Open the URL shown by Vite.
4. Build production:
   - `npm run build`
5. Preview build:
   - `npm run preview`

## 6) Seed Sample Data

Sample data is provided in:
- `src/data/sampleData.js`

Run seed script:
- Windows PowerShell:
  - `$env:VITE_FIREBASE_API_KEY="..."`
  - `$env:VITE_FIREBASE_AUTH_DOMAIN="..."`
  - `$env:VITE_FIREBASE_PROJECT_ID="..."`
  - `$env:VITE_FIREBASE_STORAGE_BUCKET="..."`
  - `$env:VITE_FIREBASE_MESSAGING_SENDER_ID="..."`
  - `$env:VITE_FIREBASE_APP_ID="..."`
  - Optional admin bootstrap:
    - `$env:ADMIN_UID="firebase-auth-uid"`
    - `$env:ADMIN_EMAIL="admin@neratix.id"`
    - `$env:ADMIN_NAME="Super Admin"`
  - `npm run seed`

Seed creates:
- Packages: Early Bird, Regular, VIP
- Vouchers: `NERATIX50`, `VIP20`
- `settings/paymentInstructions` default values
- Optional `admins/{ADMIN_UID}` if provided

## 7) Voucher Logic Implemented

Validation checks:
- voucher exists
- `isActive = true`
- valid date range
- `usedCount < quota`
- package match (`appliesToAll` or `packageIds` contains selected package)
- supports `FIXED` and `PERCENT`
- supports `maxDiscount`

Return values:
- `discountAmount`
- `finalPrice`
- voucher snapshot for registration document

## 8) Security / Basic Rules

- Admin routes are protected in frontend via Firebase Auth + `admins/{uid}` active check.
- Firestore/Storage rules included.
- Payment proof file type and size validated on client.
- Voucher usage count incremented in Firestore transaction during registration creation.

## 9) Deployment (Low-budget Friendly)

- Frontend deploy to Firebase Hosting static site.
- No VPS required.
- No Midtrans / Express / Prisma / PostgreSQL.

## 10) Notes for Production Hardening

- Restrict public registration updates in Firestore rules more strictly (attach anonymous user/session token or move critical writes to Cloud Functions later).
- Add pagination for admin registrations if volume grows.
- Add background expiry scheduler (Cloud Scheduler + Cloud Functions) for `EXPIRED` status automation.

## 11) Upload Bukti Bayar ke Google Drive (Tanpa Firebase Storage)

Jika Firebase Storage belum aktif, upload bukti bayar bisa dialihkan ke Google Drive melalui Google Apps Script.

1. Buka `script.new` dengan akun Google yang punya akses ke folder Drive tujuan.
2. Salin kode dari `scripts/google-drive-upload-apps-script.gs`.
3. Pastikan `DRIVE_FOLDER_ID` sesuai folder tujuan.
4. Deploy:
   - `Deploy` -> `New deployment`
   - Type: `Web app`
   - Execute as: `Me`
   - Who has access: `Anyone`
5. Salin URL Web App, lalu isi ke `.env`:
   - `VITE_DRIVE_UPLOAD_WEBAPP_URL=https://script.google.com/macros/s/.../exec`
6. Restart dev server (`npm run dev`).

Metadata yang tersimpan ke Google Sheet:
- `timestamp`
- `registrationId`
- `fullName`
- `email`
- `phone`
- `fileName`
- `fileId`
- `fileUrl`
- `submittedAt`
