import { Outlet } from "react-router-dom";

import NavBar from "@/components/layout/NavBar";
import { useOrderSocket } from "@/hooks/useOrderSocket";

/** Layout for signed-in pages: skip link, header, main landmark and the live order socket. */
export default function AppShell() {
  useOrderSocket();

  return (
    <div className="min-h-screen bg-slate-50">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-white px-4 py-2 font-medium text-orange-900 shadow focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to main content
      </a>
      <NavBar />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        <Outlet />
      </main>
    </div>
  );
}
