import { Loader2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AnticipoPermissionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clienteNombre: string;
  autorizadoSinAnticipo: boolean;
  isUpdating: boolean;
  onConfirm: () => Promise<void>;
}

export function AnticipoPermissionDialog({
  open,
  onOpenChange,
  clienteNombre,
  autorizadoSinAnticipo,
  isUpdating,
  onConfirm,
}: AnticipoPermissionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFEEE0] text-[#7C5730] dark:bg-[#332414] dark:text-[#EEBD8E]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle>
                {autorizadoSinAnticipo
                  ? "Volver a pedir anticipo"
                  : "Permitir pedidos sin anticipo"}
              </DialogTitle>
              <DialogDescription>{clienteNombre}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <p className="text-sm leading-relaxed text-[#4B463E] dark:text-[#B4C0CE]">
          {autorizadoSinAnticipo
            ? "En los próximos pedidos de este cliente se volverá a pedir anticipo para confirmar."
            : "Este cliente podrá hacer pedidos sin dejar dinero por adelantado."}
        </p>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isUpdating}
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
          <Button
            type="button"
            variant={autorizadoSinAnticipo ? "destructive" : "default"}
            disabled={isUpdating}
            onClick={() => void onConfirm()}
          >
            {isUpdating && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
            {autorizadoSinAnticipo ? "Pedir anticipo" : "Permitir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
