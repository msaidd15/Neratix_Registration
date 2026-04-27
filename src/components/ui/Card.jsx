export default function Card({ title, subtitle, children, className = "" }) {
  return (
    <section className={`rounded-3xl border border-white/70 bg-white p-5 shadow-glow sm:p-6 ${className}`}>
      {title ? <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">{title}</h2> : null}
      {subtitle ? <p className="mt-1 text-sm text-slate-600">{subtitle}</p> : null}
      <div className={title || subtitle ? "mt-4" : ""}>{children}</div>
    </section>
  );
}
