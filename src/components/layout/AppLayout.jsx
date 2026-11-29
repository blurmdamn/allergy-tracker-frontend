import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import BottomNav from "./BottomNav";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function AppLayout({ pageFallback = null }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <Header />

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 pb-28 pt-4 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:px-6 lg:pb-10 lg:pt-6">
        <Sidebar />

        <main id="main" key={location.pathname} className="min-w-0 animate-rise space-y-6">
          {/* меню остаётся на месте, пока грузится страница */}
          <Suspense fallback={pageFallback}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <BottomNav />
    </div>
  );
}
