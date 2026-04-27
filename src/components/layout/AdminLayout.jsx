import { NavLink, Outlet, useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import { useAuth } from "../../contexts/AuthContext";
import neratixLogo from "../../assets/neratix-logo.png";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard" },
  { to: "/admin/registrations", label: "Registrations" },
  { to: "/admin/packages", label: "Packages" },
  { to: "/admin/vouchers", label: "Vouchers" },
  { to: "/admin/settings", label: "Settings" },
];

export default function AdminLayout() {
  const { logout, profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-4 sm:px-6 lg:px-10">
      <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-brand-200/45 blur-3xl" />
      <div className="pointer-events-none absolute -right-28 bottom-0 h-96 w-96 rounded-full bg-accent-200/50 blur-3xl" />

      <header className="mx-auto w-full max-w-7xl">
        <div className="rounded-3xl border border-white/70 bg-white/85 px-4 py-4 shadow-glow backdrop-blur-sm sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src={neratixLogo} alt="Neratix Logo" className="h-14 w-16 rounded-xl bg-brand-50/60 p-1.5 object-contain" />
              <div>
                <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">Neratix Admin Registration</h1>
                <p className="text-xs text-slate-500">Signed in as {profile?.name ?? "Admin"}</p>
              </div>
            </div>
            <Button variant="secondary" onClick={handleLogout}>
              Logout
            </Button>
          </div>

          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-xl border px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "border-brand-200 bg-brand-100/90 text-brand-800"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <div className="relative z-10 mx-auto mt-5 grid w-full max-w-7xl grid-cols-1 gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-5 rounded-3xl border border-white/70 bg-white/85 p-4 shadow-soft backdrop-blur-sm">
            <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Navigation</p>
            <nav className="space-y-1.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive ? "bg-brand-100/90 text-brand-800" : "text-slate-600 hover:bg-slate-100"
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <span className="text-xs text-slate-400">/</span>
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>

        <main className="space-y-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
