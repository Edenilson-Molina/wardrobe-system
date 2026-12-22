import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Box,
  CalendarDays,
  ClipboardList,
  FileText,
  Moon,
  Ruler,
  Scissors,
  Search,
  ShieldCheck,
  Sun,
  UserCog,
  Users,
} from "lucide-react";

import { useTheme } from "@/components/specific/ThemeProvider";
import { ROLES } from "@/constants/permissions";
import { useSessionStore } from "@/store/session.store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { searchClientesService } from "@/features/clientes/services/clientes.services";
import { listCotizacionesService } from "@/features/cotizaciones/services/cotizaciones.services";
import { listPedidosService } from "@/features/pedidos/services/pedidos.services";

interface CommandItem {
  id: string;
  group: "Navegación" | "Acciones" | "Clientes" | "Cotizaciones" | "Pedidos";
  label: string;
  subtitle?: string;
  keywords?: string;
  onSelect: () => void;
  icon: typeof Box;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CommandPalette = ({ open, onOpenChange }: CommandPaletteProps) => {
  const navigate = useNavigate();
  const { setTheme } = useTheme();
  const hasRole = useSessionStore((state) => state.hasRole);
  const isAdmin = hasRole(ROLES.ADMINISTRADOR);
  const [query, setQuery] = useState("");
  const [dynamicItems, setDynamicItems] = useState<CommandItem[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return;
    }

    const cargarRecientes = async () => {
      try {
        const [clientesRes, cotizacionesRes, pedidosRes] = await Promise.all([
          searchClientesService(),
          listCotizacionesService(),
          listPedidosService(),
        ]);

        const items: CommandItem[] = [
          ...clientesRes.data.slice(0, 8).map((c) => ({
            id: `cli-${c.id}`,
            group: "Clientes" as const,
            label: c.nombre,
            subtitle: c.telefono || c.email || `${c.cantidadDestinatarios} dest.`,
            icon: Users,
            onSelect: () => {
              navigate(`/clientes/${c.id}`);
              onOpenChange(false);
            },
          })),
          ...cotizacionesRes.data.slice(0, 8).map((cot) => ({
            id: `cot-${cot.id}`,
            group: "Cotizaciones" as const,
            label: `${cot.correlativo} · ${cot.clienteNombre}`,
            subtitle: `${cot.estado} · $${cot.totalCotizado.toFixed(2)}`,
            icon: FileText,
            onSelect: () => {
              navigate(`/cotizaciones/${cot.id}`);
              onOpenChange(false);
            },
          })),
          ...pedidosRes.data.slice(0, 8).map((ped) => ({
            id: `ped-${ped.id}`,
            group: "Pedidos" as const,
            label: `${ped.correlativo} · ${ped.clienteNombre}`,
            subtitle: `${ped.estado} · $${ped.totalAcordado.toFixed(2)}`,
            icon: ClipboardList,
            onSelect: () => {
              navigate(`/pedidos/${ped.id}`);
              onOpenChange(false);
            },
          })),
        ];

        setDynamicItems(items);
      } catch {
        // Silencioso si falla alguna consulta rápida
      }
    };

    void cargarRecientes();
  }, [open, navigate, onOpenChange]);

  const staticItems: CommandItem[] = useMemo(
    () => [
      {
        id: "nav-inicio",
        group: "Navegación",
        label: "Ir a Inicio",
        icon: Box,
        onSelect: () => {
          navigate("/");
          onOpenChange(false);
        },
      },
      {
        id: "nav-clientes",
        group: "Navegación",
        label: "Ir a Clientes",
        icon: Users,
        onSelect: () => {
          navigate("/clientes");
          onOpenChange(false);
        },
      },
      {
        id: "nav-cotizaciones",
        group: "Navegación",
        label: "Ir a Cotizaciones",
        icon: FileText,
        onSelect: () => {
          navigate("/cotizaciones");
          onOpenChange(false);
        },
      },
      {
        id: "nav-pedidos",
        group: "Navegación",
        label: "Ir a Pedidos",
        icon: ClipboardList,
        onSelect: () => {
          navigate("/pedidos");
          onOpenChange(false);
        },
      },
      {
        id: "nav-produccion",
        group: "Navegación",
        label: "Ir a Producción",
        subtitle: "Tablero Kanban de taller",
        keywords: "kanban taller corte costura prueba ajustes revision",
        icon: Scissors,
        onSelect: () => {
          navigate("/produccion");
          onOpenChange(false);
        },
      },
      {
        id: "nav-planificacion",
        group: "Navegación",
        label: "Ir a Planificación semanal",
        subtitle: "Calendario, agenda y capacidad",
        keywords: "calendario agenda capacidad semanal bloques",
        icon: CalendarDays,
        onSelect: () => {
          navigate("/planificacion");
          onOpenChange(false);
        },
      },
      {
        id: "nav-reportes",
        group: "Navegación",
        label: "Ir a Reportes operativos",
        subtitle: "Entregas, ingresos y tiempos",
        keywords: "metricas kpi entregas ingresos tiempos estadisticas",
        icon: BarChart3,
        onSelect: () => {
          navigate("/reportes");
          onOpenChange(false);
        },
      },
      {
        id: "nav-catalogo",
        group: "Navegación",
        label: "Ir a Catálogo y medidas",
        icon: Ruler,
        onSelect: () => {
          navigate("/catalogo");
          onOpenChange(false);
        },
      },
      ...(isAdmin
        ? [
            {
              id: "nav-usuarios",
              group: "Navegación" as const,
              label: "Ir a Usuarios y roles",
              subtitle: "Cuentas de acceso y permisos",
              keywords: "seguridad usuarios roles permisos cuentas sastre",
              icon: ShieldCheck,
              onSelect: () => {
                navigate("/usuarios");
                onOpenChange(false);
              },
            },
          ]
        : []),
      {
        id: "nav-perfil",
        group: "Navegación",
        label: "Ir a Mi perfil",
        subtitle: "Editar cuenta y contraseña",
        keywords: "perfil cuenta contraseña clave usuario",
        icon: UserCog,
        onSelect: () => {
          navigate("/perfil");
          onOpenChange(false);
        },
      },
      {
        id: "theme-light",
        group: "Acciones",
        label: "Cambiar a modo claro",
        icon: Sun,
        onSelect: () => {
          setTheme("light");
          onOpenChange(false);
        },
      },
      {
        id: "theme-dark",
        group: "Acciones",
        label: "Cambiar a modo oscuro",
        icon: Moon,
        onSelect: () => {
          setTheme("dark");
          onOpenChange(false);
        },
      },
    ],
    [navigate, onOpenChange, setTheme, isAdmin]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = [...staticItems, ...dynamicItems];
    if (!q) return all.slice(0, 12);
    return all.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle?.toLowerCase().includes(q) ||
        item.keywords?.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [query, staticItems, dynamicItems]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    itemRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (filtered.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      filtered[activeIndex]?.onSelect();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-0 overflow-hidden p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Búsqueda rápida del taller</DialogTitle>
          <DialogDescription>
            Navega entre módulos, clientes, cotizaciones y pedidos.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center border-b border-[#CDC6BA]/60 px-4 py-3 dark:border-[#2B3B4E]/60">
          <Search className="mr-3 h-4 w-4 shrink-0 text-[#7C5730] dark:text-[#EEBD8E]" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Buscar cliente, COT-..., PED-... o sección…"
            className="h-9 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
          />
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#4B463E] dark:text-[#B4C0CE]">
              Sin coincidencias para "{query}".
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item, index) => {
                const Icon = item.icon;
                const isSelected = index === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      ref={(el) => {
                        itemRefs.current[index] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={item.onSelect}
                      className={`flex w-full items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors focus-visible:outline-none ${
                        isSelected
                          ? "bg-[#F5EDE1] dark:bg-[#162436]"
                          : "hover:bg-[#F5EDE1]/70 dark:hover:bg-[#162436]/70"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-[#7C5730] dark:text-[#EEBD8E]" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#1E1B14] dark:text-[#EDF2F7]">
                            {item.label}
                          </p>
                          {item.subtitle && (
                            <p className="truncate text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full border border-[#CDC6BA]/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:border-[#2B3B4E] dark:text-[#B4C0CE]">
                        {item.group}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
