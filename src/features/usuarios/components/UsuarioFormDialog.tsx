import { useEffect, useState } from "react";
import { Check, Loader2, Shield } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/utils/apiError";
import {
  actualizarUsuarioSchema,
  crearUsuarioSchema,
} from "../schemas/usuario.schema";
import {
  createUsuarioService,
  updateUsuarioService,
} from "../services/usuarios.services";
import type {
  RolResumenResponse,
  UsuarioResumenResponse,
} from "../types/usuarios.interface";

interface UsuarioFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usuario: UsuarioResumenResponse | null;
  rolesDisponibles: RolResumenResponse[];
  currentUserId?: string;
  onSaved: (usuario: UsuarioResumenResponse) => void;
}

export const UsuarioFormDialog = ({
  open,
  onOpenChange,
  usuario,
  rolesDisponibles,
  currentUserId,
  onSaved,
}: UsuarioFormDialogProps) => {
  const isEditing = Boolean(usuario);
  const isSelf = Boolean(usuario && currentUserId && usuario.id === currentUserId);

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [activo, setActivo] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (usuario) {
      setName(usuario.name);
      setLastName(usuario.lastName);
      setEmail(usuario.email);
      setUserName(usuario.userName);
      setPassword("");
      setSelectedRoles(usuario.roles);
      setActivo(usuario.activo);
    } else {
      setName("");
      setLastName("");
      setEmail("");
      setUserName("");
      setPassword("");
      setSelectedRoles([]);
      setActivo(true);
    }
    setErrors({});
    setApiError("");
  }, [open, usuario]);

  const toggleRole = (code: string) => {
    setSelectedRoles((prev) =>
      prev.includes(code) ? prev.filter((r) => r !== code) : [...prev, code]
    );
    setErrors((prev) => {
      if (!prev.roles) return prev;
      const next = { ...prev };
      delete next.roles;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError("");

    const payload = {
      name,
      lastName,
      email,
      userName,
      roles: selectedRoles,
      activo,
      ...(isEditing ? {} : { password }),
    };

    const parsed = isEditing
      ? actualizarUsuarioSchema.safeParse(payload)
      : crearUsuarioSchema.safeParse(payload);

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    try {
      setIsSaving(true);
      if (isEditing && usuario) {
        const { data } = await updateUsuarioService(usuario.id, {
          name: parsed.data.name,
          lastName: parsed.data.lastName,
          email: parsed.data.email,
          userName: parsed.data.userName,
          roles: parsed.data.roles,
          activo: parsed.data.activo,
        });
        onSaved(data);
      } else {
        const createData = parsed.data as typeof parsed.data & { password: string };
        const { data } = await createUsuarioService({
          name: createData.name,
          lastName: createData.lastName,
          email: createData.email,
          userName: createData.userName,
          password: createData.password,
          roles: createData.roles,
          activo: createData.activo,
        });
        onSaved(data);
      }
      onOpenChange(false);
    } catch (error) {
      setApiError(
        getApiErrorMessage(error, "No fue posible guardar el usuario.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="border-b border-[#CDC6BA]/50 px-6 py-4 dark:border-[#2B3B4E]/60">
          <DialogTitle className="font-['Crimson_Pro',serif] text-2xl font-semibold text-[#142334] dark:text-[#EDF2F7]">
            {isEditing ? "Editar usuario" : "Nuevo usuario"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Actualiza los datos de acceso y los roles asignados."
              : "Crea una cuenta de acceso para el personal del taller."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
            {apiError && (
              <ErrorBanner message={apiError} onDismiss={() => setApiError("")} />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="usr-name">Nombre *</Label>
                <Input
                  id="usr-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Elmer"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="usr-lastname">Apellido *</Label>
                <Input
                  id="usr-lastname"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Ej. Rosales"
                  aria-invalid={Boolean(errors.lastName)}
                />
                {errors.lastName && (
                  <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                    {errors.lastName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="usr-username">Usuario *</Label>
                <Input
                  id="usr-username"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="ej. sastre.elmer"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.userName)}
                />
                {errors.userName && (
                  <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                    {errors.userName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="usr-email">Correo electrónico *</Label>
                <Input
                  id="usr-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="correo@atelier.com"
                  autoComplete="off"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            {!isEditing && (
              <div className="space-y-1.5">
                <Label htmlFor="usr-password">Contraseña inicial *</Label>
                <Input
                  id="usr-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.password)}
                />
                {errors.password && (
                  <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                    {errors.password}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label>Roles asignados *</Label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {rolesDisponibles.map((rol) => {
                  const selected = selectedRoles.includes(rol.code);
                  return (
                    <button
                      key={rol.id}
                      type="button"
                      onClick={() => toggleRole(rol.code)}
                      className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors ${
                        selected
                          ? "border-[#142334] bg-[#142334]/5 dark:border-[#EEBD8E] dark:bg-[#EEBD8E]/10"
                          : "border-[#CDC6BA]/70 bg-white hover:bg-[#FBF3E6]/60 dark:border-[#2B3B4E] dark:bg-[#111C2B] dark:hover:bg-[#162436]"
                      }`}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <span className="inline-flex items-start gap-1.5 text-sm font-medium text-[#142334] dark:text-[#EDF2F7]">
                          <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C5730] dark:text-[#EEBD8E]" />
                          <span>{rol.name}</span>
                        </span>
                        {selected && (
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#142334] text-white dark:bg-[#EEBD8E] dark:text-[#0B131E]">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#4B463E] dark:text-[#B4C0CE]">
                        {rol.permisos.length > 0
                          ? `${rol.permisos.length} permiso(s) especiales`
                          : "Operación estándar de taller"}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.roles && (
                <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                  {errors.roles}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#CDC6BA]/60 bg-[#FBF3E6]/50 px-3.5 py-2.5 dark:border-[#2B3B4E]/60 dark:bg-[#162436]/50">
              <div>
                <p className="text-sm font-medium text-[#142334] dark:text-[#EDF2F7]">
                  Estado de la cuenta
                </p>
                <p className="text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                  {isSelf
                    ? "Tu propia cuenta permanece activa en esta sesión."
                    : "Las cuentas inactivas no pueden iniciar sesión."}
                </p>
              </div>
              <Button
                type="button"
                variant={activo ? "default" : "outline"}
                size="sm"
                disabled={isSelf}
                onClick={() => setActivo((prev) => !prev)}
                className="shrink-0"
              >
                <Badge
                  variant="outline"
                  className={
                    activo
                      ? "border-transparent bg-transparent px-0 text-inherit"
                      : "border-transparent bg-transparent px-0 text-inherit"
                  }
                >
                  {activo ? "Activo" : "Inactivo"}
                </Badge>
              </Button>
            </div>
          </div>

          <DialogFooter className="border-t border-[#CDC6BA]/50 px-6 py-3.5 dark:border-[#2B3B4E]/60">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSaving} className="gap-2">
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEditing ? "Guardar cambios" : "Crear usuario"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
