import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"

import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from "@/components/ui/collapsible"

import {
  BarChart3,
  Box,
  CalendarDays,
  ChevronRight,
  ChevronsUpDown,
  ClipboardList,
  FileText,
  Loader2,
  type LucideIcon,
  Ruler,
  Scissors,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import { LogOut } from "lucide-react";

import { WardrobeLogo } from "@/components/shared/WardrobeLogo";
import { ROLES } from "@/constants/permissions";
import { logoutService } from "@/features/auth/services/auth.services";
import { useSessionStore } from "@/store/session.store";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

interface SidebarNavItem {
  title: string;
  url: string;
  icon: LucideIcon;
  items?: Array<{ title: string; url: string }>;
}

const menuItems: Array<{ seccion: string; data: SidebarNavItem[] }> = [
  {
    seccion: "Taller",
    data: [
      {
        title: "Inicio",
        url: "/",
        icon: Box,
      },
      {
        title: "Producción",
        url: "/produccion",
        icon: Scissors,
      },
      {
        title: "Planificación",
        url: "/planificacion",
        icon: CalendarDays,
      },
      {
        title: "Reportes",
        url: "/reportes",
        icon: BarChart3,
      },
    ],
  },
  {
    seccion: "Comercial",
    data: [
      {
        title: "Clientes",
        url: "/clientes",
        icon: Users,
      },
      {
        title: "Cotizaciones",
        url: "/cotizaciones",
        icon: FileText,
      },
      {
        title: "Pedidos",
        url: "/pedidos",
        icon: ClipboardList,
      },
    ],
  },
  {
    seccion: "Configuración",
    data: [
      {
        title: "Catálogo y medidas",
        url: "/catalogo",
        icon: Ruler,
      },
    ],
  },
];

export function AppSidebar() {
  const logout = useSessionStore((state) => state.logout);
  const user = useSessionStore((state) => state.user);
  const roles = useSessionStore((state) => state.roles);
  const hasRole = useSessionStore((state) => state.hasRole);
  const isAdmin = hasRole(ROLES.ADMINISTRADOR);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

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
      setIsLoading(true);
      await logoutService();
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    } finally {
      logout();
      setIsLoading(false);
      navigate("/iniciar-sesion", { replace: true });
    }
  };

  const location = useLocation();
  const currentPath = location.pathname;

  const isRouteActive = (url: Array<{ url: string }>) => {
    const isActive = url.some((route) => currentPath.includes(route.url));
    return isActive;
  }

  return (
    <Sidebar
      variant="sidebar"
      className="bg-[#142334] dark:bg-[#111C2B] text-white border-r border-white/10 dark:border-[#2B3B4E]/50 print:hidden"
    >
      <SidebarHeader className="pb-2">
        <div className="flex flex-col items-center gap-2 justify-center pt-4">
          <WardrobeLogo size={68} tone="light" />
          <div className="flex flex-col items-center">
            <span className="text-sm font-semibold tracking-[0.12em] text-white uppercase text-center">
              Atelier Elmer
            </span>
            <span className="text-[10px] font-medium tracking-[0.16em] text-[#EAF1FF]/75 dark:text-[#D4E4FB]/70 uppercase">
              Taller
            </span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="sidebar-scroll px-2">
        {menuItems.map((section, sectionIndex) => {
          const sectionItems =
            section.seccion === "Configuración" && isAdmin
              ? [
                  ...section.data,
                  {
                    title: "Usuarios y roles",
                    url: "/usuarios",
                    icon: ShieldCheck,
                  },
                ]
              : section.data;
          return (
            <SidebarGroup
              key={section.seccion}
              className={sectionIndex > 0 ? "mt-2 pt-1" : ""}
            >
              <SidebarGroupLabel className="px-3 text-[11px] font-medium uppercase tracking-[0.08em] text-[#EAF1FF]/65 dark:text-[#D4E4FB]/60">
                {section.seccion}
              </SidebarGroupLabel>
              <SidebarMenu>
                {sectionItems.map((item) => {
                const isCurrent =
                  item.url === "/"
                    ? currentPath === "/"
                    : currentPath.startsWith(item.url);
                if (item.items) {
                  return (
                    <Collapsible
                      key={item.title}
                      asChild
                      defaultOpen={isRouteActive(item.items)}
                      className="group/collapsible"
                    >
                      <SidebarMenuItem className={isRouteActive(item.items) ? "px-2" : "px-3"}>
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton tooltip={item.title}>
                            {item.icon && <item.icon className="!size-5 text-[#EAF1FF] dark:text-[#D4E4FB]" />}
                            <span className="font-medium text-white">{item.title}</span>
                            <ChevronRight className="ml-auto text-[#EAF1FF] transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="m-1">
                          <SidebarMenuSub>
                            {item.items?.map((subItem) => (
                              <SidebarMenuSubItem key={subItem.title}>
                                <SidebarMenuSubButton asChild isActive={subItem.url === currentPath}>
                                  <Link to={subItem.url}>
                                    <span className="text-[#EAF1FF]">{subItem.title}</span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      isActive={isCurrent}
                      className={
                        isCurrent
                          ? "rounded-md bg-[#1E3148] dark:bg-[#162436] text-white border border-white/15 dark:border-[#2B3B4E] px-3 py-2 font-medium hover:bg-[#1E3148] dark:hover:bg-[#1E2F45]"
                          : "rounded-md text-[#EAF1FF]/85 dark:text-[#D4E4FB]/85 px-3 py-2 font-medium hover:bg-[#1E3148]/60 dark:hover:bg-[#162436]/70 hover:text-white"
                      }
                    >
                      <Link to={item.url} className="flex items-center gap-3">
                        {item.icon && (
                          <item.icon
                            className={`!size-5 ${
                              isCurrent
                                ? "text-[#B4885D] dark:text-[#EEBD8E]"
                                : "text-[#EAF1FF]/80 dark:text-[#D4E4FB]/80"
                            }`}
                          />
                        )}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
          );
        })}
      </SidebarContent>
      <SidebarFooter className="shrink-0 p-3">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#1E3148]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 dark:hover:bg-[#162436]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1E3148] text-xs font-semibold text-white ring-1 ring-white/15 dark:bg-[#264363]">
                {initials}
              </span>
              <span className="min-w-0 flex-1 space-y-0.5">
                <span className="block truncate text-[13px] font-semibold leading-snug text-white">
                  {displayName}
                </span>
                <span className="block truncate text-[11px] font-medium uppercase leading-snug tracking-[0.08em] text-[#EAF1FF]/65 dark:text-[#D4E4FB]/65">
                  {primaryRole}
                </span>
              </span>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-[#EAF1FF]/70" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="center"
            sideOffset={8}
            className="w-[var(--radix-dropdown-menu-trigger-width)]"
          >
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
              disabled={isLoading}
              onClick={() => void handleLogout()}
              className="text-[#BA1A1A] hover:bg-[#FFDAD6]/60 focus:bg-[#FFDAD6]/60 focus:text-[#BA1A1A] dark:text-[#FFB4AB] dark:hover:bg-[#93000A]/30 dark:focus:bg-[#93000A]/30 dark:focus:text-[#FFB4AB]"
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="mr-2 h-4 w-4" />
              )}
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}


