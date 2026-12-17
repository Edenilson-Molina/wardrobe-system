import { FormEvent, useEffect, useState } from "react";
import { Check, Loader2, Pencil, Ruler, Scissors, X } from "lucide-react";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { GarmentIcon } from "@/components/shared/GarmentIcon";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PERMISSIONS } from "@/constants/permissions";
import { useSessionStore } from "@/store/session.store";
import {
  actualizarPrecioBaseService,
  getTiposPrendaService,
} from "../services/catalogo.services";
import { TipoPrendaResponse } from "../types/catalogo.interface";

const formatCampoLabel = (campo: string) => {
  const cleaned = campo.replace(/_/g, " ").trim();
  if (!cleaned) return campo;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
};

const CatalogoPage = () => {
  const hasPermission = useSessionStore((state) => state.hasPermission);
  const canEditPrices = hasPermission(PERMISSIONS.PRECIOS_EDITAR);

  const [tipos, setTipos] = useState<TipoPrendaResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [precioDraft, setPrecioDraft] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const cargarCatalogo = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      const { data } = await getTiposPrendaService();
      setTipos(data);
    } catch (error) {
      console.error("Error cargando catálogo:", error);
      setErrorMessage("No fue posible cargar el catálogo de prendas.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void cargarCatalogo();
  }, []);

  const iniciarEdicion = (tipo: TipoPrendaResponse) => {
    setEditingId(tipo.id);
    setPrecioDraft(tipo.precioBase.toFixed(2));
  };

  const guardarPrecio = async (event: FormEvent, id: string) => {
    event.preventDefault();
    const valor = Number(precioDraft);
    if (Number.isNaN(valor) || valor < 0) {
      setErrorMessage("Ingresa un precio base válido (mayor o igual a 0).");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");
      const { data } = await actualizarPrecioBaseService(id, {
        precioBase: valor,
      });
      setTipos((prev) => prev.map((t) => (t.id === id ? data : t)));
      setEditingId(null);
    } catch (error) {
      console.error("Error actualizando precio:", error);
      setErrorMessage("No fue posible actualizar el precio base.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Cabecera de página uniforme */}
      <section className="flex flex-col justify-between gap-6 border-b border-[#CDC6BA]/60 pb-6 dark:border-[#2B3B4E]/50 md:flex-row md:items-end">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <Scissors
              aria-hidden="true"
              className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]"
            />
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              Catálogo de prendas
            </span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#254D70] dark:text-[#EDF2F7] lg:text-[34px]">
            Catálogo de prendas y medidas
          </h1>
          <p className="max-w-prose text-sm text-[#4B463E] dark:text-[#B4C0CE]">
            Tipos de prenda activos, mano de obra base y campos requeridos en
            centímetros.
          </p>
        </div>
      </section>

      <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage("")} />

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-[#4B463E] dark:text-[#B4C0CE]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Cargando catálogo...</span>
        </div>
      ) : (
        <section
          aria-label="Prendas activas"
          className="animate-atelier-stagger grid grid-cols-1 items-stretch gap-4 md:gap-6 lg:grid-cols-2"
        >
          {tipos.map((tipo) => (
            <article
              key={tipo.id}
              className="flex h-full flex-col gap-5 rounded-2xl border border-[#CDC6BA]/60 bg-white p-4 shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)] md:gap-6 md:p-6"
            >
              <header className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F5EDE1] dark:bg-[#162436]">
                    <GarmentIcon
                      codigoOrNombre={tipo.codigo || tipo.nombre}
                      className="h-5 w-5 text-[#7C5730] dark:text-[#EEBD8E]"
                    />
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <h2 className="text-lg font-semibold leading-snug text-[#254D70] dark:text-[#EDF2F7]">
                      {tipo.nombre}
                    </h2>
                    <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                      <span className="text-[#7C5730] dark:text-[#EEBD8E]">{tipo.genero}</span>
                      {" · "}
                      {tipo.codigo}
                    </span>
                  </div>
                </div>

                {editingId === tipo.id ? (
                  <form
                    onSubmit={(e) => guardarPrecio(e, tipo.id)}
                    className="flex shrink-0 items-center gap-1.5"
                  >
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={precioDraft}
                      onChange={(e) => setPrecioDraft(e.target.value)}
                      className="h-9 w-24 rounded-[10px] border-[#CDC6BA] bg-white text-right tabular-nums dark:border-[#2B3B4E] dark:bg-[#162436]"
                      aria-label="Nuevo precio base"
                      required
                    />
                    <Button
                      type="submit"
                      size="icon"
                      className="h-9 w-9 rounded-[10px] bg-[#142334] text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]"
                      disabled={isSaving}
                      aria-label="Guardar precio"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 rounded-[10px] text-[#4B463E] hover:bg-[#EFE7DB] dark:text-[#B4C0CE] dark:hover:bg-[#1E2F45]"
                      onClick={() => setEditingId(null)}
                      aria-label="Cancelar edición"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </form>
                ) : (
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-full bg-[#FFEEE0] px-3 py-1 text-sm font-semibold tabular-nums text-[#472A06] dark:bg-[#332414] dark:text-[#FFDCBD]">
                      ${tipo.precioBase.toFixed(2)}
                    </span>
                    {canEditPrices && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-11 w-11 rounded-[10px] text-[#4B463E] hover:bg-[#EFE7DB] hover:text-[#1E1B14] dark:text-[#B4C0CE] dark:hover:bg-[#1E2F45] dark:hover:text-[#EDF2F7] md:h-9 md:w-9"
                        onClick={() => iniciarEdicion(tipo)}
                        aria-label={`Editar ${tipo.nombre}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                )}
              </header>

              <div className="flex flex-col gap-3 border-t border-[#CDC6BA]/40 pt-4 dark:border-[#2B3B4E]/40">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <Ruler
                      aria-hidden="true"
                      className="h-4 w-4 text-[#4B463E] dark:text-[#B4C0CE]"
                    />
                    <span className="text-xs font-medium uppercase tracking-[0.06em] text-[#4B463E] dark:text-[#B4C0CE]">
                      Esquema de medidas
                    </span>
                  </div>
                  {tipo.esquemaActivo && (
                    <span className="text-xs font-medium tabular-nums text-[#4B463E] dark:text-[#B4C0CE]">
                      v{tipo.esquemaActivo.version} · {tipo.esquemaActivo.unidad}
                    </span>
                  )}
                </div>

                <ul
                  aria-label={`Medidas requeridas para ${tipo.nombre}`}
                  className="flex flex-wrap gap-2"
                >
                  {tipo.esquemaActivo?.camposRequeridos.map((campo) => (
                    <li
                      key={campo}
                      className="rounded-full border border-[#CDC6BA]/80 bg-[#FBF3E6] px-3 py-1 text-xs font-medium text-[#1E1B14] dark:border-[#2B3B4E] dark:bg-[#162436] dark:text-[#EDF2F7]"
                    >
                      {formatCampoLabel(campo)}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
};

export default CatalogoPage;
