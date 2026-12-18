import { useState } from "react";
import { Loader2, LogOut, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { CommandPalette } from "@/components/shared/CommandPalette";
import { WardrobeLogo } from "@/components/shared/WardrobeLogo";
import { ModeToggle } from "@/components/specific/ModeToggle";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { logoutService } from "@/features/auth/services/auth.services";
import { useSessionStore } from "@/store/session.store";

export const AppNavbar = () => {
  const navigate = useNavigate();
  const user = useSessionStore((state) => state.user);
  const roles = useSessionStore((state) => state.roles);
  const logout = useSessionStore((state) => state.logout);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const displayName = user
    ? `${user.name} ${user.lastName}`.trim() || user.userName
    : "Personal del taller";

  const initials = user
    ? `${user.name?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() ||
      user.userName.slice(0, 2).toUpperCase()
    : "AE";

  const primaryRole = roles[0] ?? "OPERATIVO";

  const handleMobileLogout = async () => {
    try {
      setIsLoggingOut(true);
      await logoutService();
    } catch (error) {
      console.error("Error cerrando sesión:", error);
    } finally {
      logout();
      navigate("/iniciar-sesion", { replace: true });
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#142334] text-white dark:border-[#2B3B4E]/50 dark:bg-[#111C2B] md:border-[#CDC6BA]/60 md:bg-white md:text-[#1E1B14] md:dark:border-[#2B3B4E]/50 md:dark:bg-[#111C2B] md:dark:text-[#EDF2F7] print:hidden">
      {/* Cabecera móvil compartida */}
      <nav
        aria-label="Barra superior móvil"
        className="flex h-16 items-center justify-between gap-2 px-3 md:hidden"
      >
        <div className="flex min-w-0 items-center gap-2">
          <WardrobeLogo size={32} tone="light" />
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-semibold uppercase tracking-[0.06em] text-white">
              Atelier Elmer
            </span>
            <span className="truncate text-[10px] font-medium uppercase tracking-[0.06em] text-[#EAF1FF]/75 dark:text-[#D4E4FB]/70">
              Gestión de taller
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Búsqueda rápida"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#EAF1FF] transition-all hover:bg-[#1E3148] hover:text-white active:scale-95 dark:hover:bg-[#162436]"
          >
            <Search className="h-4 w-4" />
          </button>
          <ModeToggle />
          <span
            aria-label={displayName}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#1E3148] text-xs font-semibold text-white dark:border-[#2B3B4E] dark:bg-[#162436]"
          >
            {initials}
          </span>
          <button
            type="button"
            onClick={handleMobileLogout}
            disabled={isLoggingOut}
            aria-label="Cerrar sesión"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#EAF1FF] transition-all hover:bg-[#1E3148] hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50 dark:hover:bg-[#162436]"
          >
            {isLoggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
          </button>
        </div>
      </nav>

      {/* Cabecera escritorio */}
      <nav
        aria-label="Barra superior"
        className="mx-auto hidden h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 md:flex lg:px-8"
      >
        <div className="flex min-w-0 items-center gap-3">
          <SidebarTrigger className="rounded-lg text-[#4B463E] hover:bg-[#EFE7DB] dark:text-[#B4C0CE] dark:hover:bg-[#1E2F45]" />
          <span className="truncate text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
            Atelier Elmer · Gestión de taller
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="inline-flex h-9 w-56 items-center justify-between gap-3 rounded-full border border-[#CDC6BA]/70 bg-[#FBF3E6] px-3.5 text-xs text-[#4B463E] transition-colors hover:bg-[#EFE7DB] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE] dark:hover:bg-[#1E2F45] lg:w-80"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#7C5730] dark:text-[#EEBD8E]" />
              <span className="truncate">Buscar cliente, pedido o sección…</span>
            </span>
            <kbd className="shrink-0 rounded border border-[#CDC6BA]/80 bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#111C2B] dark:text-[#B4C0CE]">
              Ctrl K
            </kbd>
          </button>
          <ModeToggle />

          <div className="flex items-center gap-2.5 rounded-full border border-[#CDC6BA]/60 bg-[#FBF3E6] py-1 pl-1 pr-3 dark:border-[#2B3B4E]/60 dark:bg-[#162436]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#142334] text-xs font-semibold text-white dark:bg-[#264363]">
              {initials}
            </div>
            <div className="hidden flex-col leading-tight sm:flex">
              <span className="text-xs font-semibold text-[#1E1B14] dark:text-[#EDF2F7]">
                {displayName}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#7C5730] dark:text-[#EEBD8E]">
                {primaryRole}
              </span>
            </div>
          </div>
        </div>
      </nav>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
};
