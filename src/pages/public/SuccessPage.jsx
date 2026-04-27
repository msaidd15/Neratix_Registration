import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Card from "../../components/ui/Card";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import { getRegistrationById } from "../../services/registrationsService";
import { formatIDR } from "../../utils/currency";

export default function SuccessPage() {
  const { registrationId } = useParams();
  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getRegistrationById(registrationId);
        setRegistration(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [registrationId]);

  if (loading) return <LoadingState text="Memuat status pembayaran..." />;
  if (error) return <ErrorState text={error} />;
  if (!registration) return <ErrorState text="Registrasi tidak ditemukan." />;

  return (
    <div className="mx-auto max-w-3xl">
      <Card title="Pendaftaran Berhasil Dikirim" subtitle="Data dan bukti pembayaranmu sudah kami terima">
        <div className="space-y-4 text-sm">
          <div className="rounded-2xl bg-gradient-to-r from-brand-700 to-brand-500 p-4 text-white shadow-glow">
            <p className="text-xs uppercase tracking-[0.12em] text-white/85">Total Bayar</p>
            <p className="mt-1 text-2xl font-semibold">{formatIDR(registration.finalPrice)}</p>
          </div>

          <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:grid-cols-2">
            <p>
              ID Registrasi: <span className="font-semibold text-slate-900">{registration.id}</span>
            </p>
            <p>
              Nama: <span className="font-semibold text-slate-900">{registration.participant.fullName}</span>
            </p>
          </div>

          <div>
            <span className="inline-flex rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-800">
              Pembayaran Berhasil
            </span>
          </div>
          <p className="text-slate-600">Pembayaran berhasil. Silakan hubungi admin untuk konfirmasi lebih lanjut.</p>
          <a
            href={`https://wa.me/6282279258938?text=${encodeURIComponent(
              `Halo admin, saya ingin konfirmasi pembayaran.\nID Registrasi: ${registration.id}\nNama: ${registration.participant.fullName}`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex rounded-xl border border-brand-100 bg-brand-50 px-4 py-2.5 text-sm font-semibold text-brand-700 transition hover:border-brand-200 hover:bg-brand-100"
          >
            Konfirmasi via WhatsApp
          </a>
        </div>
      </Card>
    </div>
  );
}
