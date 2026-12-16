import { lazy } from "react";
import type { Router } from "@/types/route.interface";
import AuthGuard from "@/guards/AuthGuard";
import PermissionGuard from "@/guards/PermissionGuard";
import GuestGuard from "@/guards/GuestGuard";
import { PERMISSIONS } from "@/constants/permissions";

export const routes: Router[] = [
  {
    path: "/",
    Layout: lazy(() => import("@/layouts/MainLayout")),
    Guard: AuthGuard,
    children: [
      {
        path: "/",
        Guard: PermissionGuard,
        meta: {
          canAccess: [PERMISSIONS.ENTREGAS_REGISTRAR],
        },
        Component: lazy(() => import("@/features/dashboard/pages/DashboardPage")),
      },
      {
        path: "/clientes",
        Component: lazy(() => import("@/features/clientes/pages/ClientesPage")),
      },
      {
        path: "/clientes/:id",
        Component: lazy(() => import("@/features/clientes/pages/ClienteDetallePage")),
      },
      {
        path: "/catalogo",
        Component: lazy(() => import("@/features/catalogo/pages/CatalogoPage")),
      },
      {
        path: "/template",
        Guard: PermissionGuard,
        meta: {
          canAccess: [PERMISSIONS.ENTREGAS_REGISTRAR],
        },
        Component: lazy(() => import("@/features/dashboard/pages/TemplatePage")),
      },
    ],
  },
  {
    path: "/iniciar-sesion",
    Guard: GuestGuard,
    Component: lazy(() => import("@/features/auth/pages/LoginPage")),
  },
  {
    path: "/acceso-denegado",
    Component: lazy(() => import("@/features/auth/pages/AccessDeniedPage")),
  },
];
