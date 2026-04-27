export default function EmptyState({ text = "Belum ada data." }) {
  return (
    <div className="rounded-2xl border border-dashed border-brand-100 bg-white/80 p-6 text-sm text-slate-600 shadow-sm backdrop-blur-sm">
      {text}
    </div>
  );
}
