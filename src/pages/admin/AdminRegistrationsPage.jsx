import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import EmptyState from "../../components/common/EmptyState";
import PaymentStatusBadge from "../../components/admin/PaymentStatusBadge";
import { deleteRegistration, listRegistrations } from "../../services/registrationsService";
import { PAYMENT_STATUSES } from "../../lib/constants";
import { formatIDR } from "../../utils/currency";
import { formatDateTime } from "../../utils/date";

export default function AdminRegistrationsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const loadRows = async () => {
      try {
        setLoading(true);
        const data = await listRegistrations(statusFilter);
        setRows(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadRows();
  }, [statusFilter]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeletingId(deleteTarget.id);
      setError("");
      await deleteRegistration(deleteTarget.id);
      setRows((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId("");
    }
  };

  return (
    <Card title="Registrations">
      <div className="mb-4 max-w-xs">
        <Select
          label="Filter Status"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          options={[
            { value: "ALL", label: "Semua Status" },
            ...Object.values(PAYMENT_STATUSES).map((item) => ({ value: item, label: item })),
          ]}
        />
      </div>

      {loading ? <LoadingState text="Memuat daftar registrasi..." /> : null}
      {!loading && error ? <ErrorState text={error} /> : null}
      {!loading && !error && !rows.length ? <EmptyState text="Belum ada registrasi." /> : null}

      {!loading && !error && rows.length ? (
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Nama</th>
                <th className="py-2">Paket</th>
                <th className="py-2">Total</th>
                <th className="py-2">Status</th>
                <th className="py-2">Tanggal</th>
                <th className="py-2">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="py-2">{row.participant?.fullName}</td>
                  <td className="py-2">{row.package?.packageName}</td>
                  <td className="py-2">{formatIDR(row.finalPrice)}</td>
                  <td className="py-2">
                    <PaymentStatusBadge status={row.paymentStatus} />
                  </td>
                  <td className="py-2">{formatDateTime(row.createdAt)}</td>
                  <td className="py-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/admin/registrations/${row.id}`} className="text-brand-700 hover:text-brand-800">
                        Detail
                      </Link>
                      <Button
                        variant="danger"
                        className="min-h-0 rounded-lg px-3 py-1.5 text-xs"
                        disabled={deletingId === row.id}
                        onClick={() => setDeleteTarget({ id: row.id, name: row.participant?.fullName ?? "-" })}
                      >
                        {deletingId === row.id ? "Menghapus..." : "Hapus"}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]" onClick={() => setDeleteTarget(null)} />
          <div
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-md rounded-3xl border border-white/80 bg-white/95 p-5 shadow-soft backdrop-blur sm:p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-600">Konfirmasi Hapus</p>
            <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">Hapus transaksi ini?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Data registrasi untuk <span className="font-semibold text-slate-800">{deleteTarget.name}</span> akan
              dihapus permanen dan tidak bisa dibatalkan.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <Button variant="secondary" className="min-h-0 px-3 py-2 text-xs" onClick={() => setDeleteTarget(null)}>
                Batal
              </Button>
              <Button
                variant="danger"
                className="min-h-0 px-3 py-2 text-xs"
                disabled={deletingId === deleteTarget.id}
                onClick={handleDelete}
              >
                {deletingId === deleteTarget.id ? "Menghapus..." : "Ya, Hapus"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
