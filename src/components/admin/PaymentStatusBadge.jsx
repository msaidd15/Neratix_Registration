import { PAYMENT_STATUSES } from "../../lib/constants";

const styleMap = {
  [PAYMENT_STATUSES.PENDING_PAYMENT]: "bg-amber-100 text-amber-800",
  [PAYMENT_STATUSES.WAITING_CONFIRMATION]: "bg-sky-100 text-sky-800",
  [PAYMENT_STATUSES.PAID]: "bg-emerald-100 text-emerald-800",
  [PAYMENT_STATUSES.FAILED]: "bg-rose-100 text-rose-800",
  [PAYMENT_STATUSES.EXPIRED]: "bg-slate-200 text-slate-700",
};

export default function PaymentStatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${styleMap[status] ?? "bg-slate-100 text-slate-800"}`}>
      {status}
    </span>
  );
}
