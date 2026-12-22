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
  ClipboardList,
  FileText,
  Loader2,
  type LucideIcon,
  Ruler,
  Scissors,
  ShieldCheck,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"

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
  const hasRole = useSessionStore((state) => state.hasRole);
  const isAdmin = hasRole(ROLES.ADMINISTRADOR);
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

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
              className={
                sectionIndex > 0
                  ? "mt-1 border-t border-white/10 pt-3 dark:border-[#2B3B4E]/50"
                  : ""
              }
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
      <SidebarFooter className="flex h-16 shrink-0 items-center justify-center border-t border-white/10 px-4 dark:border-[#2B3B4E]/50">
        <Button
          type="button"
          onClick={handleLogout}
          disabled={isLoading}
          className="h-9 w-full rounded-md border border-white/15 bg-[#1E3148]/85 font-medium text-white hover:bg-[#1E3148] dark:border-[#2B3B4E] dark:bg-[#162436] dark:hover:bg-[#1E2F45]"
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Cerrando sesión...
            </>
          ) : (
            <>
              <LogOut className="size-4" />
              Cerrar sesión
            </>
          )}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}


