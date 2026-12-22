import { useEffect, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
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
import { cambiarPasswordSchema } from "../schemas/usuario.schema";
import { cambiarPasswordUsuarioService } from "../services/usuarios.services";
import type { UsuarioResumenResponse } from "../types/usuarios.interface";

interface CambiarPasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usuario: UsuarioResumenResponse | null;
  onSuccess: () => void;
}

export const CambiarPasswordDialog = ({
  open,
  onOpenChange,
  usuario,
  onSuccess,
}: CambiarPasswordDialogProps) => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNewPassword("");
    setConfirmPassword("");
    setErrors({});
    setApiError("");
  }, [open, usuario]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuario) return;
    setApiError("");

    const parsed = cambiarPasswordSchema.safeParse({
      newPassword,
      confirmPassword,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    try {
      setIsSaving(true);
      await cambiarPasswordUsuarioService(usuario.id, {
        newPassword: parsed.data.newPassword,
      });
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      setApiError(
        getApiErrorMessage(error, "No fue posible actualizar la contraseña.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-['Crimson_Pro',serif] text-2xl font-semibold text-[#142334] dark:text-[#EDF2F7]">
            <KeyRound className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]" />
            Cambiar contraseña
          </DialogTitle>
          <DialogDescription>
            {usuario
              ? `Define una nueva contraseña para ${usuario.name} ${usuario.lastName} (@${usuario.userName}).`
              : "Define una nueva contraseña."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {apiError && (
            <ErrorBanner message={apiError} onDismiss={() => setApiError("")} />
          )}

          <div className="space-y-1.5">
            <Label htmlFor="pwd-new">Nueva contraseña *</Label>
            <Input
              id="pwd-new"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.newPassword)}
            />
            {errors.newPassword && (
              <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                {errors.newPassword}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pwd-confirm">Confirmar contraseña *</Label>
            <Input
              id="pwd-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite la contraseña"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmPassword)}
            />
            {errors.confirmPassword && (
              <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <DialogFooter>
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
              Actualizar contraseña
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
