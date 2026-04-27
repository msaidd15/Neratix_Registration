import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import LoadingState from "../../components/common/LoadingState";
import ErrorState from "../../components/common/ErrorState";
import PaymentStatusBadge from "../../components/admin/PaymentStatusBadge";
import { approvePayment, getRegistrationById, rejectPayment } from "../../services/registrationsService";
import { PAYMENT_STATUSES } from "../../lib/constants";
import { formatIDR } from "../../utils/currency";
import { formatDateTime } from "../../utils/date";
import { useAuth } from "../../contexts/AuthContext";

export default function AdminRegistrationDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectStatus, setRejectStatus] = useState(PAYMENT_STATUSES.FAILED);
  const [error, setError] = useState("");

  const loadDetail = async () => {
    try {
      setLoading(true);
      const data = await getRegistrationById(id);
      setItem(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleApprove = async () => {
    try {
      setActionLoading(true);
      await approvePayment(id, user.uid);
      await loadDetail();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      setActionLoading(true);
      await rejectPayment(id, user.uid, rejectStatus);
      await loadDetail();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingState text="Memuat detail registrasi..." />;
  if (error && !item) return <ErrorState text={error} />;
  if (!item) return <ErrorState text="Registrasi tidak ditemukan." />;

  return (
    <div className="space-y-4">
      <Card title={`Registrasi ${item.id}`}>
        <div className="grid gap-2 text-sm md:grid-cols-2">
          <p>
            <span className="text-slate-500">Nama:</span> {item.participant.fullName}
          </p>
          <p>
            <span className="text-slate-500">Email:</span> {item.participant.email}
          </p>
          <p>
            <span className="text-slate-500">No HP:</span> {item.participant.phone}
          </p>
          <p>
            <span className="text-slate-500">Paket:</span> {item.package.packageName}
          </p>
          <p>
            <span className="text-slate-500">Harga awal:</span> {formatIDR(item.originalPrice)}
          </p>
          <p>
            <span className="text-slate-500">Diskon:</span> {formatIDR(item.discountAmount)}
          </p>
          <p>
            <span className="text-slate-500">Final:</span> {formatIDR(item.finalPrice)}
          </p>
          <p>
            <span className="text-slate-500">Metode:</span> {item.paymentMethod}
          </p>
          <p>
            <span className="text-slate-500">Dibuat:</span> {formatDateTime(item.createdAt)}
          </p>
          <p>
            <span className="text-slate-500">Status:</span> <PaymentStatusBadge status={item.paymentStatus} />
          </p>
        </div>

        {item.paymentProofUrl ? (
          <div className="mt-4">
            <p className="mb-2 text-sm font-medium">Bukti Pembayaran</p>
            <a href={item.paymentProofUrl} target="_blank" rel="noreferrer">
              <img src={item.paymentProofUrl} alt="bukti pembayaran" className="max-h-80 rounded-lg border border-slate-200" />
            </a>
          </div>
        ) : null}
      </Card>

      <Card title="Aksi Admin">
        <div className="flex flex-wrap gap-3">
          <Button variant="success" onClick={handleApprove} disabled={actionLoading}>
            Approve Payment
          </Button>
          <div className="min-w-48">
            <Select
              value={rejectStatus}
              onChange={(event) => setRejectStatus(event.target.value)}
              options={[
                { value: PAYMENT_STATUSES.FAILED, label: "Set FAILED" },
                { value: PAYMENT_STATUSES.PENDING_PAYMENT, label: "Kembali PENDING_PAYMENT" },
              ]}
            />
          </div>
          <Button variant="danger" onClick={handleReject} disabled={actionLoading}>
            Reject Payment
          </Button>
        </div>
        {error ? <div className="mt-3"><ErrorState text={error} /></div> : null}
      </Card>
    </div>
  );
}
