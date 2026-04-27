import { useEffect, useState } from "react";
import Card from "../../components/ui/Card";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import SummaryCard from "../../components/admin/SummaryCard";
import { getDashboardSummary } from "../../services/dashboardService";

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const data = await getDashboardSummary();
        setSummary(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadSummary();
  }, []);

  if (loading) return <LoadingState text="Memuat ringkasan dashboard..." />;
  if (error) return <ErrorState text={error} />;

  const totalRegistrations = Number(summary.totalRegistrations ?? 0);
  const totalPaid = Number(summary.totalPaid ?? 0);
  const waitingConfirmation = Number(summary.totalWaitingConfirmation ?? 0);
  const paidRate = totalRegistrations > 0 ? Math.round((totalPaid / totalRegistrations) * 100) : 0;
  const waitingRate = totalRegistrations > 0 ? Math.round((waitingConfirmation / totalRegistrations) * 100) : 0;
  const today = new Intl.DateTimeFormat("id-ID", { dateStyle: "full" }).format(new Date());

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden border border-brand-100/70 bg-gradient-to-br from-brand-700 via-brand-700 to-brand-900 p-6 text-white shadow-soft sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-100">Dashboard Overview</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Neratix Admin Registration</h2>
            <p className="mt-2 text-sm text-brand-50/90">Pantau perkembangan registrasi dan pembayaran secara real-time.</p>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-right backdrop-blur-sm">
            <p className="text-xs uppercase tracking-wide text-brand-100">Updated</p>
            <p className="mt-1 text-sm font-semibold">{today}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-5">
        <SummaryCard label="Total Packages" value={summary.totalPackages} tone="slate" />
        <SummaryCard label="Total Vouchers" value={summary.totalVouchers} tone="brand" />
        <SummaryCard label="Total Registrations" value={totalRegistrations} tone="brand" helper="Seluruh data pendaftar" />
        <SummaryCard label="Total Paid" value={totalPaid} tone="emerald" helper={`${paidRate}% dari total registrasi`} />
        <SummaryCard
          label="Waiting Confirmation"
          value={waitingConfirmation}
          tone="amber"
          helper={`${waitingRate}% menunggu verifikasi`}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <Card title="Kinerja Pembayaran" subtitle="Perbandingan pembayaran sukses dan menunggu konfirmasi">
          <div className="space-y-4">
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Paid</span>
                <span>{paidRate}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100">
                <div className="h-2.5 rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${paidRate}%` }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Waiting Confirmation</span>
                <span>{waitingRate}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100">
                <div className="h-2.5 rounded-full bg-amber-400 transition-all duration-500" style={{ width: `${waitingRate}%` }} />
              </div>
            </div>
          </div>
        </Card>

        <Card title="Aktivitas Ringkas" subtitle="Sorotan metrik utama hari ini">
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white/80 px-3 py-2.5">
              <span className="text-slate-600">Registrasi aktif</span>
              <span className="font-semibold text-slate-900">{totalRegistrations}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white/80 px-3 py-2.5">
              <span className="text-slate-600">Pembayaran berhasil</span>
              <span className="font-semibold text-emerald-700">{totalPaid}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white/80 px-3 py-2.5">
              <span className="text-slate-600">Menunggu konfirmasi</span>
              <span className="font-semibold text-amber-700">{waitingConfirmation}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
