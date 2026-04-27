export default function ErrorState({ text = "Terjadi kesalahan." }) {
  return <div className="rounded-2xl border border-rose-200 bg-rose-50/95 p-4 text-sm text-rose-700 shadow-sm">{text}</div>;
}
