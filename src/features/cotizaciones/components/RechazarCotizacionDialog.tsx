import { Loader2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface RechazarCotizacionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  correlativo: string;
  clienteNombre: string;
  isUpdating: boolean;
  onConfirm: () => Promise<void>;
}

export function RechazarCotizacionDialog({
  open,
  onOpenChange,
  correlativo,
  clienteNombre,
  isUpdating,
  onConfirm,
}: RechazarCotizacionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FFDAD6] text-[#BA1A1A] dark:bg-[#93000A]/60 dark:text-[#FFB4AB]">
              <XCircle className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle>Rechazar cotización</DialogTitle>
              <DialogDescription>
                {correlativo} · {clienteNombre}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <p className="text-sm leading-relaxed text-[#4B463E] dark:text-[#B4C0CE]">
          ¿Confirmas que deseas marcar esta cotización como rechazada? No podrá
          convertirse en pedido después.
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
            variant="destructive"
            disabled={isUpdating}
            onClick={async () => {
              await onConfirm();
              onOpenChange(false);
            }}
          >
            {isUpdating && <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />}
            Rechazar cotización
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
