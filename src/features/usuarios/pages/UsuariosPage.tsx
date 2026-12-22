import { useCallback, useEffect, useMemo, useState } from "react";
import {
  KeyRound,
  MoreVertical,
  Pencil,
  Power,
  Search,
  Shield,
  UserPlus,
  Users,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSessionStore } from "@/store/session.store";
import { getApiErrorMessage } from "@/utils/apiError";
import { CambiarPasswordDialog } from "../components/CambiarPasswordDialog";
import { UsuarioFormDialog } from "../components/UsuarioFormDialog";
import {
  cambiarEstadoUsuarioService,
  listRolesService,
  listUsuariosService,
} from "../services/usuarios.services";
import type {
  RolResumenResponse,
  UsuarioResumenResponse,
} from "../types/usuarios.interface";

type FiltroEstado = "todos" | "activos" | "inactivos";

const getInitials = (name: string, lastName: string) =>
  `${name.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase() || "US";

const UsuariosPage = () => {
  const currentUser = useSessionStore((state) => state.user);

  const [usuarios, setUsuarios] = useState<UsuarioResumenResponse[]>([]);
  const [roles, setRoles] = useState<RolResumenResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [search, setSearch] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("todos");

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UsuarioResumenResponse | null>(
    null
  );
  const [pwdOpen, setPwdOpen] = useState(false);
  const [pwdUser, setPwdUser] = useState<UsuarioResumenResponse | null>(null);

  const cargarDatos = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMsg("");
      const [usersRes, rolesRes] = await Promise.all([
        listUsuariosService(),
        listRolesService(),
      ]);
      setUsuarios(usersRes.data);
      setRoles(rolesRes.data);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible cargar la lista de usuarios.")
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const filtrados = useMemo(() => {
    const q = search.trim().toLowerCase();
    return usuarios.filter((u) => {
      if (filtroEstado === "activos" && !u.activo) return false;
      if (filtroEstado === "inactivos" && u.activo) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.lastName.toLowerCase().includes(q) ||
        u.userName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.roleNames.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [usuarios, search, filtroEstado]);

  const activosCount = useMemo(
    () => usuarios.filter((u) => u.activo).length,
    [usuarios]
  );

  const handleSavedUser = (saved: UsuarioResumenResponse) => {
    setUsuarios((prev) => {
      const exists = prev.some((u) => u.id === saved.id);
      if (exists) {
        return prev.map((u) => (u.id === saved.id ? saved : u));
      }
      return [saved, ...prev];
    });
  };

  const handleToggleEstado = async (usuario: UsuarioResumenResponse) => {
    try {
      setErrorMsg("");
      const { data } = await cambiarEstadoUsuarioService(usuario.id, {
        activo: !usuario.activo,
      });
      handleSavedUser(data);
    } catch (error) {
      setErrorMsg(
        getApiErrorMessage(error, "No fue posible cambiar el estado del usuario.")
      );
    }
  };

  const openCreate = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const openEdit = (u: UsuarioResumenResponse) => {
    setEditingUser(u);
    setFormOpen(true);
  };

  const openPassword = (u: UsuarioResumenResponse) => {
    setPwdUser(u);
    setPwdOpen(true);
  };

  const renderActionsMenu = (u: UsuarioResumenResponse) => {
    const isSelf = currentUser?.id === u.id;
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Acciones de ${u.name} ${u.lastName}`}
            className="h-8 w-8"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => openEdit(u)}>
            <Pencil className="mr-2 h-4 w-4" />
            Editar datos y roles
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => openPassword(u)}>
            <KeyRound className="mr-2 h-4 w-4" />
            Cambiar contraseña
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            disabled={isSelf && u.activo}
            onClick={() => void handleToggleEstado(u)}
          >
            <Power className="mr-2 h-4 w-4" />
            {u.activo ? "Desactivar cuenta" : "Activar cuenta"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  return (
    <div className="animate-atelier-enter mx-auto flex w-full max-w-6xl flex-col gap-5 pb-10">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
            <Shield className="h-3.5 w-3.5" />
            <span>Seguridad y accesos</span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#254D70] dark:text-[#EDF2F7] lg:text-[34px]">
            Usuarios y roles
          </h1>
          <p className="mt-0.5 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
            Administra las cuentas del personal del taller y sus permisos de acceso.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreate}
          className="h-10 shrink-0 gap-2 self-start sm:self-auto"
        >
          <UserPlus className="h-4 w-4" />
          Nuevo usuario
        </Button>
      </section>

      {errorMsg && (
        <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg("")} />
      )}

      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B463E]/70 dark:text-[#B4C0CE]/70" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, usuario o rol..."
            className="h-10 pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
          <span className="text-xs tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
            {activosCount} activos de {usuarios.length}
          </span>
          <Tabs
            value={filtroEstado}
            onValueChange={(v) => setFiltroEstado(v as FiltroEstado)}
          >
            <TabsList>
              <TabsTrigger value="todos">Todos</TabsTrigger>
              <TabsTrigger value="activos">Activos</TabsTrigger>
              <TabsTrigger value="inactivos">Inactivos</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </section>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : filtrados.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Sin usuarios para mostrar"
          description={
            search || filtroEstado !== "todos"
              ? "Prueba cambiando los filtros o el término de búsqueda."
              : "Crea el primer usuario del taller para asignar roles."
          }
          action={
            !search && filtroEstado === "todos" ? (
              <Button type="button" onClick={openCreate} className="gap-2">
                <UserPlus className="h-4 w-4" />
                Nuevo usuario
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Vista escritorio */}
          <Card className="hidden overflow-hidden rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-[#CDC6BA]/50 hover:bg-transparent dark:border-[#2B3B4E]/50">
                  <TableHead>Usuario</TableHead>
                  <TableHead>Acceso</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="w-12 text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtrados.map((u) => (
                  <TableRow
                    key={u.id}
                    className={`border-[#CDC6BA]/40 dark:border-[#2B3B4E]/40 ${
                      !u.activo ? "opacity-65" : ""
                    }`}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-[#CDC6BA]/60 dark:border-[#2B3B4E]">
                          <AvatarFallback className="bg-[#FBF3E6] text-xs font-semibold text-[#142334] dark:bg-[#162436] dark:text-[#EEBD8E]">
                            {getInitials(u.name, u.lastName)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-[#142334] dark:text-[#EDF2F7]">
                            {u.name} {u.lastName}
                            {currentUser?.id === u.id && (
                              <span className="ml-2 text-[11px] font-normal text-[#7C5730] dark:text-[#EEBD8E]">
                                (Tú)
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                      @{u.userName}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {u.roleNames.map((roleName) => (
                          <Badge
                            key={roleName}
                            variant="outline"
                            className="border-[#CDC6BA] bg-[#FBF3E6]/70 text-[#142334] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#EDF2F7]"
                          >
                            {roleName}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          u.activo
                            ? "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]"
                            : "border-[#CDC6BA] bg-[#EFE7DB]/60 text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]"
                        }
                      >
                        {u.activo ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {renderActionsMenu(u)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Vista móvil */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtrados.map((u) => (
              <Card
                key={u.id}
                className={`rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] ${
                  !u.activo ? "opacity-70" : ""
                }`}
              >
                <CardContent className="flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9 border border-[#CDC6BA]/60 dark:border-[#2B3B4E]">
                        <AvatarFallback className="bg-[#FBF3E6] text-xs font-semibold text-[#142334] dark:bg-[#162436] dark:text-[#EEBD8E]">
                          {getInitials(u.name, u.lastName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#142334] dark:text-[#EDF2F7]">
                          {u.name} {u.lastName}
                        </p>
                        <p className="truncate text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                          @{u.userName} · {u.email}
                        </p>
                      </div>
                    </div>
                    {renderActionsMenu(u)}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {u.roleNames.map((roleName) => (
                        <Badge
                          key={roleName}
                          variant="outline"
                          className="border-[#CDC6BA] bg-[#FBF3E6]/70 text-[#142334] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#EDF2F7]"
                        >
                          {roleName}
                        </Badge>
                      ))}
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        u.activo
                          ? "border-[#1F6E43]/40 bg-[#1F6E43]/10 text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]"
                          : "border-[#CDC6BA] bg-[#EFE7DB]/60 text-[#4B463E] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#B4C0CE]"
                      }
                    >
                      {u.activo ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      <UsuarioFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        usuario={editingUser}
        rolesDisponibles={roles}
        currentUserId={currentUser?.id}
        onSaved={handleSavedUser}
      />

      <CambiarPasswordDialog
        open={pwdOpen}
        onOpenChange={setPwdOpen}
        usuario={pwdUser}
        onSuccess={() => {
          /* confirmación silenciosa; estado sin error */
        }}
      />
    </div>
  );
};

export default UsuariosPage;
