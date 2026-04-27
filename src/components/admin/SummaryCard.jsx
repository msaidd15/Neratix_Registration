import Card from "../ui/Card";

const toneStyles = {
  brand: "border-brand-100/80 bg-gradient-to-br from-white to-brand-50/60",
  emerald: "border-emerald-100 bg-gradient-to-br from-white to-emerald-50/70",
  amber: "border-amber-100 bg-gradient-to-br from-white to-amber-50/70",
  slate: "border-slate-200 bg-gradient-to-br from-white to-slate-50",
};

export default function SummaryCard({ label, value, tone = "brand", helper }) {
  return (
    <Card className={`border ${toneStyles[tone] ?? toneStyles.brand} p-4 sm:p-5`}>
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</p>
        <p className="text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
        {helper ? <p className="text-xs text-slate-500">{helper}</p> : null}
      </div>
    </Card>
  );
}
