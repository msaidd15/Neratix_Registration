import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import neratixLogo from "../../assets/neratix-logo.png";

export default function PublicLayout() {
  useEffect(() => {
    const body = document.body;
    const html = document.documentElement;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlOverflow = html.style.overflow;

    body.style.overflow = "hidden";
    html.style.overflow = "hidden";

    return () => {
      body.style.overflow = prevBodyOverflow;
      html.style.overflow = prevHtmlOverflow;
    };
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-gray-100">
      <header className="shrink-0 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-[980px] items-center gap-3 px-4 py-3">
          <img src={neratixLogo} alt="Neratix Logo" className="h-12 w-12 object-contain" />
          <div>
            <h1 className="m-0 text-base font-semibold text-slate-900">
              Neratix Student Registration
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Platform pendaftaran resmi program robotik Neratix
            </p>
          </div>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <div className="mx-auto max-w-[980px] px-4 pt-4 pb-[230px] lg:pb-[80px]">
          <Outlet />
          <div className="h-[18vh] lg:h-0" />
        </div>
      </main>
    </div>
  );
}
