import { ACCEPTED_PAYMENT_PROOF_TYPES, MAX_PAYMENT_PROOF_SIZE } from "../lib/constants";

export const validatePaymentProofFile = (file) => {
  if (!file) return "File bukti pembayaran wajib diunggah.";
  if (!ACCEPTED_PAYMENT_PROOF_TYPES.includes(file.type)) {
    return "Format file tidak didukung. Gunakan JPG, PNG, atau WEBP.";
  }
  if (file.size > MAX_PAYMENT_PROOF_SIZE) {
    return "Ukuran file maksimal 2MB.";
  }
  return null;
};
