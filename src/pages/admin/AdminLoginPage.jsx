import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import ErrorState from "../../components/common/ErrorState";
import { adminLogin } from "../../services/authService";
import { useAuth } from "../../contexts/AuthContext";
import neratixLogo from "../../assets/neratix-logo.png";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { isAdmin, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      await adminLogin(form.email, form.password);
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate min-h-screen overflow-hidden px-4 py-8 sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full bg-brand-200/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-accent-200/60 blur-3xl" />

      <div className="mx-auto grid w-full max-w-6xl items-stretch gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-3xl border border-white/70 bg-gradient-to-br from-brand-700 via-brand-700 to-brand-900 p-6 text-white shadow-soft sm:p-8">
          <div className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em]">
            <span className="h-2 w-2 rounded-full bg-emerald-300" />
            Neratix Admin Registration Panel
          </div>

          <div className="mt-8">
            <img
              src={neratixLogo}
              alt="Neratix Logo"
              className="h-20 w-24 rounded-2xl bg-white/10 p-2 object-contain brightness-0 invert shadow-lg"
            />
            <h1 className="mt-6 max-w-md text-3xl font-semibold tracking-tight sm:text-4xl">Kelola Operasional dengan Nyaman</h1>
            <p className="mt-3 max-w-xl text-sm text-brand-50/90 sm:text-base">
              Akses dashboard untuk memantau registrasi, pembayaran, paket belajar, dan voucher dalam satu alur kerja
              yang cepat dan rapi.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
              <p className="text-xs uppercase tracking-wide text-white/70">Workflow</p>
              <p className="mt-1 text-sm font-semibold">Lebih efisien</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
              <p className="text-xs uppercase tracking-wide text-white/70">Monitoring</p>
              <p className="mt-1 text-sm font-semibold">Real-time</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
              <p className="text-xs uppercase tracking-wide text-white/70">Akses</p>
              <p className="mt-1 text-sm font-semibold">Aman</p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/70 bg-white/85 p-5 shadow-glow backdrop-blur-sm sm:p-6 lg:p-7">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Welcome Back</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Admin Registration Login</h2>
            <p className="mt-1 text-sm text-slate-600">Masuk untuk melanjutkan pengelolaan data pendaftaran.</p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              required
              placeholder="admin@neratix.id"
              autoComplete="email"
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              required
              placeholder="Masukkan password"
              autoComplete="current-password"
            />
            {error ? <ErrorState text={error} /> : null}
            <Button type="submit" disabled={submitting} className="w-full">
              {submitting ? "Masuk..." : "Masuk ke Dashboard"}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
