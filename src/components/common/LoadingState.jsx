export default function LoadingState({ text = "Memuat data..." }) {
  return (
    <div className="rounded-2xl border border-brand-100 bg-white/85 p-6 text-sm text-slate-600 shadow-soft backdrop-blur-sm">
      {text}
    </div>
  );
}
