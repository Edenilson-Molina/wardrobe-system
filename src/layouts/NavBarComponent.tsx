import { useState } from "react";
import { Loader2, LogOut, Search, ShieldCheck, UserCog } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { CommandPalette } from "@/components/shared/CommandPalette";
import { WardrobeLogo } from "@/components/shared/WardrobeLogo";
import { ModeToggle } from "@/components/specific/ModeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ROLES } from "@/constants/permissions";
import { logoutService } from "@/features/auth/services/auth.services";
import { useSessionStore } from "@/store/session.store";

export const AppNavbar = () => {
  const navigate = useNavigate();
  const user = useSessionStore((state) => state.user);
  const roles = useSessionStore((state) => state.roles);
  const hasRole = useSessionStore((state) => state.hasRole);
  const logout = useSessionStore((state) => state.logout);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const isAdmin = hasRole(ROLES.ADMINISTRADOR);

  const displayName = user
    ? `${user.name} ${user.lastName}`.trim() || user.userName
    : "Personal del taller";

  const initials = user
    ? `${user.name?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() ||
      user.userName.slice(0, 2).toUpperCase()
    : "AE";

  const primaryRole = roles[0] ?? "OPERATIVO";

  const handleLogout = async () => {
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

  const renderAvatarMenu = (mobile = false) => (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Cuenta de ${displayName}`}
          className={
            mobile
              ? "flex h-8 w-8 items-center justify-center rounded-full bg-[#1E3148] text-xs font-semibold text-white transition-transform hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white dark:bg-[#162436]"
              : "flex h-9 w-9 items-center justify-center rounded-full bg-[#142334] text-xs font-semibold text-white transition-transform hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5730] dark:bg-[#264363]"
          }
        >
          {initials}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="space-y-0.5 font-normal">
          <p className="truncate text-sm font-medium leading-snug text-[#142334] dark:text-[#EDF2F7]">
            {displayName}
          </p>
          <p className="truncate text-[11px] font-medium uppercase leading-snug tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
            {primaryRole}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate("/perfil")}>
          <UserCog className="mr-2 h-4 w-4" />
          Mi perfil
        </DropdownMenuItem>
        {isAdmin && (
          <DropdownMenuItem onClick={() => navigate("/usuarios")}>
            <ShieldCheck className="mr-2 h-4 w-4" />
            Usuarios y roles
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={isLoggingOut}
          onClick={() => void handleLogout()}
          className="text-[#BA1A1A] hover:bg-[#FFDAD6]/60 focus:bg-[#FFDAD6]/60 focus:text-[#BA1A1A] dark:text-[#FFB4AB] dark:hover:bg-[#93000A]/30 dark:focus:bg-[#93000A]/30 dark:focus:text-[#FFB4AB]"
        >
          {isLoggingOut ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="mr-2 h-4 w-4" />
          )}
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#142334] text-white dark:border-[#2B3B4E]/50 dark:bg-[#111C2B] md:border-b-0 md:bg-[#F5EDE1]/85 md:text-[#1E1B14] md:backdrop-blur-md md:dark:bg-[#0B131E]/85 md:dark:text-[#EDF2F7] print:hidden">
      {/* Cabecera móvil compartida */}
      <nav
        aria-label="Barra superior móvil"
        className="flex h-16 items-center justify-between gap-2 px-3 md:hidden"
      >
        <div className="flex min-w-0 items-center gap-2">
          <WardrobeLogo size={32} tone="light" />
          <span className="truncate text-sm font-semibold uppercase tracking-[0.06em] text-white">
            Atelier Elmer
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Búsqueda rápida"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#EAF1FF] transition-colors hover:bg-[#1E3148] hover:text-white active:scale-95 dark:hover:bg-[#162436]"
          >
            <Search className="h-4 w-4" />
          </button>
          <ModeToggle />
          {renderAvatarMenu(true)}
        </div>
      </nav>

      {/* Cabecera escritorio minimalista */}
      <nav
        aria-label="Barra superior"
        className="hidden h-16 w-full items-center justify-between gap-3 px-4 sm:px-6 md:flex lg:px-8"
      >
        <div className="flex items-center">
          <SidebarTrigger className="rounded-lg text-[#4B463E] hover:bg-[#EFE7DB] dark:text-[#B4C0CE] dark:hover:bg-[#1E2F45]" />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="inline-flex h-9 w-60 items-center justify-between gap-3 rounded-full border border-[#CDC6BA]/60 bg-white/80 px-3.5 text-sm text-[#4B463E] shadow-[0_1px_2px_rgba(20,35,52,0.04)] transition-all hover:border-[#B4885D]/60 hover:bg-white dark:border-[#2B3B4E]/70 dark:bg-[#111C2B]/80 dark:text-[#B4C0CE] dark:hover:border-[#EEBD8E]/40 dark:hover:bg-[#162436] lg:w-80"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Search className="h-4 w-4 shrink-0 text-[#7C5730] dark:text-[#EEBD8E]" />
              <span className="truncate">Buscar cliente, pedido o sección…</span>
            </span>
            <kbd className="shrink-0 rounded-md bg-[#F5EDE1] px-1.5 py-0.5 font-mono text-[11px] text-[#4B463E] dark:bg-[#162436] dark:text-[#B4C0CE]">
              Ctrl K
            </kbd>
          </button>
          <ModeToggle />
          {renderAvatarMenu(false)}
        </div>
      </nav>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </header>
  );
};
