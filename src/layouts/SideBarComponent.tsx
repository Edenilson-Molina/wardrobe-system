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
  Box,
  SquareTerminal,
  ChevronRight,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"

import { LogOut } from "lucide-react";

import { WardrobeLogo } from "@/components/shared/WardrobeLogo";
import { logoutService } from "@/features/auth/services/auth.services";
import { useSessionStore } from "@/store/session.store";
import { useNavigate } from "react-router-dom";
import { Fragment, useState } from "react";

const menuItems = [
  {
    seccion: "Proyectos",
    data: [
      {
        title: "Inicio",
        url: "/",
        icon: Box,
      },
      {
        title: "Dashboard",
        url: "#",
        icon: SquareTerminal,
        items: [
          {
            title: "Templates",
            url: "/template",
          }
        ],
      },
    ]
  },
]

export function AppSidebar() {
  const logout = useSessionStore((state) => state.logout);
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

  const isRouteActive = (url: Array<{ url: string }>) => {
    const currentPath = window.location.pathname;
    const isActive = url.some((route) => currentPath.includes(route.url));
    return isActive;
  }

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <div className="flex flex-col items-center gap-2 justify-center pt-4">
          <WardrobeLogo size={68} tone="light" />
          <span className="font-extrabold tracking-wide text-[#EFE4D2] uppercase text-center">Atelier Elmer</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            { 
              menuItems.map((section) => (
                <Fragment key={section.seccion}>
                  <SidebarGroupLabel className="text-[#EFE4D2]">{section.seccion}</SidebarGroupLabel>
                  {section.data.map((item) => {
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
                                {item.icon && <item.icon className="!size-6 text-[#EFE4D2] dark:text-gray-300" />}
                                <span className="font-semibold text-[#EFE4D2]">{item.title}</span>
                                <ChevronRight className="ml-auto text-[#EFE4D2] transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                              </SidebarMenuButton>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="m-1">
                              <SidebarMenuSub>
                                {item.items?.map((subItem) => (
                                  <SidebarMenuSubItem key={subItem.title} className={subItem.url === window.location.pathname ? "relative before:absolute before:left-[-0.77rem] before:top-1/2 before:h-4 before:w-1 before:-translate-y-1/2 before:rounded before:bg-sidebar-ring" : ""}>
                                    <SidebarMenuSubButton asChild isActive={subItem.url === window.location.pathname}>
                                    <a href={subItem.url}>
                                      <span className="text-[#EFE4D2]">{subItem.title}</span>
                                    </a>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                ))}
                              </SidebarMenuSub>
                            </CollapsibleContent>
                          </SidebarMenuItem>
                        </Collapsible>
                      )
                    } else {
                      return (
                        <SidebarMenuItem key={item.title} className={item.url === window.location.pathname ? "relative before:absolute before:-left-3 before:top-1/2 before:h-4 before:w-1 before:-translate-y-1/2 before:rounded before:bg-sidebar-primary" : ""}>
                          <SidebarMenuButton asChild tooltip={item.title} isActive={item.url === window.location.pathname} className={!(item.url === window.location.pathname) ? "p-2" : "p-1 pl-2"}>
                            <a href={item.url} className="flex items-center gap-2">
                              {item.icon && <item.icon className="!size-6 text-[#EFE4D2] dark:text-gray-300" />}
                              <span className="font-semibold text-[#EFE4D2]">{item.title}</span>
                            </a>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    }
                  })}
                </Fragment>
              ))
            }
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <Button
          type="button"
          variant="secondary"
          onClick={ handleLogout }
          disabled={isLoading}
        >
          {
            isLoading ? 
              <>
                <Loader2 className="animate-spin" />
                Cerrando sesión...
              </>
              :
              <>
                <LogOut className="size-4" />
                Cerrar sesión
              </>
          }
        </Button>
      </SidebarFooter>
    </Sidebar>
  )
}


