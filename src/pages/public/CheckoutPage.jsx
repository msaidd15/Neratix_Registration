import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import { getRegistrationById, submitPaymentProof, updateRegistrationPaymentMethod } from "../../services/registrationsService";
import { getPaymentInstructions } from "../../services/settingsService";
import { uploadPaymentProof } from "../../services/storageService";
import { PAYMENT_METHODS } from "../../lib/constants";
import { formatIDR } from "../../utils/currency";

const BANK_ACCOUNTS = [
  {
    bankName: "Bank Mandiri",
    accountNumber: "1630009887012",
    accountHolder: "Muhammad Said",
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/a/ad/Bank_Mandiri_logo_2016.svg",
  },
  {
    bankName: "Bank BRI",
    accountNumber: "223901011786501",
    accountHolder: "Muhammad Said",
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/6/68/BANK_BRI_logo.svg",
  },
];

export default function CheckoutPage() {
  const { registrationId } = useParams();
  const navigate = useNavigate();
  const [registration, setRegistration] = useState(null);
  const [instructions, setInstructions] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [reg, setting] = await Promise.all([
          getRegistrationById(registrationId),
          getPaymentInstructions(),
        ]);
        setRegistration(reg);
        if (reg.paymentMethod !== PAYMENT_METHODS.BANK_TRANSFER) {
          await updateRegistrationPaymentMethod(registrationId, PAYMENT_METHODS.BANK_TRANSFER);
          setRegistration({ ...reg, paymentMethod: PAYMENT_METHODS.BANK_TRANSFER });
        }
        setInstructions(setting);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [registrationId]);

  const handleUploadProof = async () => {
    if (!file) {
      setError("Pilih file bukti pembayaran terlebih dahulu.");
      return;
    }

    try {
      setSubmitting(true);
      setUploadProgress(0);
      setError("");
      const uploaded = await uploadPaymentProof({
        registrationId,
        file,
        participant: registration?.participant,
        onProgress: setUploadProgress,
      });
      await submitPaymentProof({
        registrationId,
        paymentProofUrl: uploaded.downloadUrl,
        paymentProofPath: uploaded.path,
      });
      navigate(`/success/${registrationId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState text="Memuat checkout..." />;
  if (error && !registration) return <ErrorState text={error} />;
  if (!registration) return <ErrorState text="Data registrasi tidak ditemukan." />;

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-white/70 bg-white/70 p-5 shadow-soft backdrop-blur-sm sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-700">Checkout</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Selesaikan Pembayaranmu</h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Transfer sesuai nominal, lalu unggah bukti pembayaran agar tim admin dapat memproses verifikasi.
        </p>
      </section>

      <Card title="Checkout Pembayaran" subtitle="Format JPG/PNG/WEBP, maksimal 2MB">
        <div className="space-y-4">
          <div className="rounded-2xl border border-brand-100 bg-brand-50/75 p-3 text-sm text-brand-900">
            Metode Pembayaran: <span className="font-semibold">Transfer Bank</span>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-brand-700 to-brand-500 p-4 text-white shadow-glow">
            <p className="text-sm text-white/85">Total Bayar</p>
            <p className="text-2xl font-bold sm:text-3xl">{formatIDR(registration.finalPrice)}</p>
          </div>

          <div className="grid gap-3">
            {BANK_ACCOUNTS.map((account) => (
              <div key={account.bankName} className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 text-sm shadow-sm">
                <div className="mb-2 flex items-center gap-3">
                  <img
                    src={account.logoUrl}
                    alt={`Logo ${account.bankName}`}
                    className="h-8 w-auto"
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>
                <p>
                  <span className="font-semibold">No. Rekening:</span> {account.accountNumber}
                </p>
                <p>
                  <span className="font-semibold">Atas Nama:</span> {account.accountHolder}
                </p>
              </div>
            ))}
            <p className="whitespace-pre-line rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
              {instructions?.bankNotes || "Transfer sesuai nominal, lalu upload bukti pembayaran."}
            </p>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
            <h3 className="text-base font-semibold text-slate-900">Upload Bukti Pembayaran</h3>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 shadow-sm file:mr-4 file:rounded-lg file:border-0 file:bg-brand-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-200"
            />
            {error ? <ErrorState text={error} /> : null}
            {submitting ? (
              <div className="rounded-2xl border border-brand-100 bg-brand-50 p-3 text-sm text-brand-700">
                Upload bukti pembayaran: {uploadProgress}%
              </div>
            ) : null}
            <Button onClick={handleUploadProof} disabled={submitting} className="w-full">
              {submitting ? "Mengunggah..." : "Kirim Bukti Pembayaran"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
