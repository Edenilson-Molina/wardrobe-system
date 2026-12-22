import { PropsWithChildren } from "react";
import { Box, ClipboardList, FileText, Scissors, Users } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/layouts/SideBarComponent";
import { AppNavbar } from "./NavBarComponent";
import { useSessionStore } from "@/store/session.store";

const MOBILE_TABS = [
  { label: "Inicio", url: "/", icon: Box },
  { label: "Clientes", url: "/clientes", icon: Users },
  { label: "Cotiz.", url: "/cotizaciones", icon: FileText },
  { label: "Pedidos", url: "/pedidos", icon: ClipboardList },
  { label: "Taller", url: "/produccion", icon: Scissors },
];

const MainLayout = ({ children }: PropsWithChildren) => {
  const { openSideBar, setOpenSideBar } = useSessionStore();
  const location = useLocation();

  return (
    <SidebarProvider open={openSideBar} onOpenChange={setOpenSideBar}>
      <AppSidebar />
      <SidebarInset className="flex h-svh w-full min-w-0 flex-col overflow-y-auto bg-[#F5EDE1] text-[#1E1B14] dark:bg-[#0B131E] dark:text-[#EDF2F7] font-['Commissioner',sans-serif]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-[#142334] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg focus:outline-none dark:focus:bg-[#264363]"
        >
          Saltar al contenido principal
        </a>
        <AppNavbar />
        <main
          id="main-content"
          tabIndex={-1}
          className={`mx-auto flex w-full min-w-0 flex-1 flex-col px-4 pt-4 pb-24 transition-[max-width] duration-200 focus:outline-none sm:px-6 md:py-6 lg:px-8 ${
            openSideBar ? "max-w-7xl" : "max-w-[1520px]"
          }`}
        >
          <div key={location.pathname} className="animate-atelier-enter flex min-w-0 flex-1 flex-col">
            {children}
          </div>
        </main>

        {/* Pie de página escritorio */}
        <footer className="hidden h-16 shrink-0 items-center border-t border-[#CDC6BA]/60 bg-[#FBF3E6] px-4 dark:border-[#2B3B4E]/50 dark:bg-[#111C2B]/60 sm:px-6 md:flex lg:px-8">
          <div
            className={`mx-auto flex w-full flex-wrap items-center justify-between gap-2 text-xs text-[#4B463E] transition-[max-width] duration-200 dark:text-[#B4C0CE] ${
              openSideBar ? "max-w-7xl" : "max-w-[1520px]"
            }`}
          >
            <span>Atelier Elmer · Taller de Confección</span>
            <span>&copy; {new Date().getFullYear()} Todos los derechos reservados</span>
          </div>
        </footer>

        {/* Barra de navegación inferior flotante estilo iOS */}
        <nav
          aria-label="Navegación principal móvil"
          className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 right-4 z-30 mx-auto max-w-md rounded-full border border-[#CDC6BA]/70 bg-white/90 p-1.5 shadow-[0_14px_32px_-10px_rgba(20,35,52,0.22)] backdrop-blur-md dark:border-[#2B3B4E]/80 dark:bg-[#111C2B]/90 dark:shadow-[0_14px_32px_-10px_rgba(0,0,0,0.55)] md:hidden print:hidden"
        >
          <div className="grid grid-cols-5 gap-1">
            {MOBILE_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive =
                tab.url === "/"
                  ? location.pathname === "/"
                  : location.pathname.startsWith(tab.url);

              return (
                <Link
                  key={tab.url}
                  to={tab.url}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-full bg-[#F5EDE1] py-1.5 text-[#142334] shadow-sm transition-all duration-200 active:scale-95 dark:bg-[#1E2F45] dark:text-[#EDF2F7]"
                      : "flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[#4B463E] transition-all duration-200 hover:bg-[#FBF3E6]/80 active:scale-95 dark:text-[#B4C0CE] dark:hover:bg-[#162436]/70"
                  }
                >
                  <Icon
                    aria-hidden="true"
                    className={`h-[18px] w-[18px] transition-colors ${
                      isActive ? "text-[#7C5730] dark:text-[#EEBD8E]" : ""
                    }`}
                  />
                  <span className="text-[11px] font-medium leading-none">{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default MainLayout;
