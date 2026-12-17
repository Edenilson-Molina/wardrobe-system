import { FormEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ChevronRight,
  Loader2,
  Mail,
  Phone,
  Plus,
  Scissors,
  Search,
  Users,
  X,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  ClienteFormValues,
  clienteSchema,
} from "../schemas/cliente.schema";
import {
  createClienteService,
  searchClientesService,
} from "../services/clientes.services";
import { ClienteResumen } from "../types/clientes.interface";

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const ClientesPage = () => {
  const navigate = useNavigate();

  const [clientes, setClientes] = useState<ClienteResumen[]>([]);
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const createForm = useForm<ClienteFormValues>({
    resolver: zodResolver(clienteSchema),
    mode: "onTouched",
    defaultValues: {
      nombre: "",
      telefono: "",
      email: "",
      notas: "",
    },
  });

  const buscarClientes = async (searchText?: string) => {
    try {
      setIsLoading(true);
      setErrorMessage("");
      const { data } = await searchClientesService(searchText);
      setClientes(data);
    } catch (error) {
      console.error("Error buscando clientes:", error);
      setErrorMessage("No fue posible consultar la lista de clientes.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void buscarClientes();
  }, []);

  const onSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    void buscarClientes(query.trim() || undefined);
  };

  const onCreateSubmit = async (values: ClienteFormValues) => {
    try {
      setIsCreating(true);
      setErrorMessage("");
      const { data } = await createClienteService({
        nombre: values.nombre.trim(),
        telefono: values.telefono?.trim() || null,
        email: values.email?.trim() || null,
        notas: values.notas?.trim() || null,
      });
      navigate(`/clientes/${data.id}`);
    } catch (error) {
      console.error("Error creando cliente:", error);
      setErrorMessage("No fue posible registrar el cliente. Revisa los datos.");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Cabecera de página uniforme */}
      <section className="flex items-end justify-between gap-4 border-b border-[#CDC6BA]/60 pb-5 dark:border-[#2B3B4E]/50 md:gap-6 md:pb-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <Scissors
              aria-hidden="true"
              className="h-4 w-4 text-[#B4885D] dark:text-[#EEBD8E]"
            />
            <span className="text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              <span className="md:hidden">Directorio</span>
              <span className="hidden md:inline">Directorio de taller</span>
            </span>
          </div>
          <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#254D70] dark:text-[#EDF2F7] lg:text-[34px]">
            Clientes
          </h1>
          <p className="hidden max-w-prose text-sm text-[#4B463E] dark:text-[#B4C0CE] md:block">
            Registro centralizado de clientes, destinatarios y sus medidas.
          </p>
        </div>

        <Button
          type="button"
          className="h-11 shrink-0 gap-2 rounded-[10px] bg-[#142334] px-4 text-sm font-medium text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54] md:px-6"
          onClick={() => setShowCreateForm((prev) => !prev)}
        >
          {showCreateForm ? (
            <>
              <X className="h-4 w-4" />
              Cancelar
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span className="md:hidden">Nuevo</span>
              <span className="hidden md:inline">Nuevo cliente</span>
            </>
          )}
        </Button>
      </section>

      <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage("")} />

      {showCreateForm && (
        <Card className="animate-atelier-enter rounded-2xl border-[#CDC6BA]/60 bg-white shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)]">
          <CardHeader>
            <CardTitle className="font-['Crimson_Pro',serif] text-2xl text-[#1E1B14] dark:text-[#EDF2F7]">
              Registrar cliente
            </CardTitle>
            <CardDescription className="text-[#4B463E] dark:text-[#B4C0CE]">
              Después podrás agregar destinatarios y capturar sus medidas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...createForm}>
              <form
                onSubmit={createForm.handleSubmit(onCreateSubmit)}
                noValidate
                className="grid gap-4 sm:grid-cols-2"
              >
                <FormField
                  control={createForm.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Nombre completo *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Ej. Carlos Mendoza"
                          className="h-11 rounded-[10px] border-[#CDC6BA] bg-white dark:border-[#2B3B4E] dark:bg-[#162436]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="telefono"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teléfono / WhatsApp</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Ej. 7788-9900"
                          className="h-11 rounded-[10px] border-[#CDC6BA] bg-white dark:border-[#2B3B4E] dark:bg-[#162436]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Correo electrónico</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          placeholder="correo@ejemplo.com"
                          className="h-11 rounded-[10px] border-[#CDC6BA] bg-white dark:border-[#2B3B4E] dark:bg-[#162436]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="notas"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>Notas</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Preferencias de contacto u observaciones"
                          className="h-11 rounded-[10px] border-[#CDC6BA] bg-white dark:border-[#2B3B4E] dark:bg-[#162436]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end sm:col-span-2">
                  <Button
                    type="submit"
                    className="h-11 rounded-[10px] bg-[#142334] px-6 text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54]"
                    disabled={isCreating}
                  >
                    {isCreating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Guardando...
                      </>
                    ) : (
                      "Guardar cliente"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {!showCreateForm && (
        <>
          {/* Barra de búsqueda */}
          <section aria-label="Buscar clientes">
            <form
              onSubmit={onSearchSubmit}
              className="flex items-center gap-2 sm:gap-3"
            >
              <div className="relative flex flex-1 items-center">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 h-5 w-5 text-[#4B463E] dark:text-[#B4C0CE]"
                />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Nombre, teléfono o correo…"
                  className="h-12 rounded-[10px] border-[#CDC6BA] bg-white pl-11 pr-4 text-base text-[#1E1B14] placeholder:text-[#74777D] dark:border-[#2B3B4E] dark:bg-[#111C2B] dark:text-[#EDF2F7] dark:placeholder:text-[#7E8E9F] md:h-11 md:text-sm"
                  aria-label="Buscar cliente por nombre, teléfono o correo"
                />
              </div>
              <Button
                type="submit"
                className="h-12 shrink-0 rounded-[10px] bg-[#142334] px-5 text-sm font-medium text-white hover:bg-[#1E3148] dark:bg-[#264363] dark:hover:bg-[#273A54] md:h-11 md:px-6"
              >
                Buscar
              </Button>
            </form>
          </section>

          {/* Listado de clientes */}
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 text-sm text-[#4B463E] dark:text-[#B4C0CE]"
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Cargando clientes...</span>
            </div>
          ) : clientes.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Sin clientes encontrados"
              description="No hay clientes registrados que coincidan con el filtro actual."
              action={
                <Button type="button" onClick={() => setShowCreateForm(true)}>
                  <Plus className="h-4 w-4" />
                  Nuevo cliente
                </Button>
              }
            />
          ) : (
            <section
              aria-label="Resultados de clientes"
              aria-live="polite"
              className="animate-atelier-stagger grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3"
            >
              {clientes.map((cliente) => (
                <Link
                  key={cliente.id}
                  to={`/clientes/${cliente.id}`}
                  className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-[#CDC6BA]/60 bg-white p-5 shadow-[0_12px_28px_-16px_rgba(20,35,52,0.10)] transition-all hover:border-[#142334]/40 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334] dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] dark:shadow-[0_12px_28px_-16px_rgba(0,0,0,0.35)] dark:hover:border-[#EEBD8E]/50 dark:focus-visible:ring-[#264363] md:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5EDE1] text-xs font-semibold text-[#142334] dark:bg-[#162436] dark:text-[#D4E4FB]"
                      >
                        {getInitials(cliente.nombre)}
                      </span>
                      <div className="flex min-w-0 flex-col">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h2 className="truncate text-base font-semibold text-[#254D70] dark:text-[#EDF2F7]">
                            {cliente.nombre}
                          </h2>
                          {cliente.autorizadoSinAnticipo && (
                            <Badge
                              variant="outline"
                              className="border-[#B4885D]/50 text-[10px] text-[#7C5730] dark:text-[#EEBD8E]"
                            >
                              Sin anticipo
                            </Badge>
                          )}
                        </div>
                        <span className="text-[11px] font-medium uppercase tracking-[0.06em] tabular-nums text-[#7C5730] dark:text-[#EEBD8E]">
                          {cliente.cantidadDestinatarios}{" "}
                          {cliente.cantidadDestinatarios === 1
                            ? "destinatario"
                            : "destinatarios"}
                        </span>
                      </div>
                    </div>

                    <ChevronRight
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-[#4B463E] dark:text-[#B4C0CE]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 border-t border-[#CDC6BA]/40 pt-3 dark:border-[#2B3B4E]/40">
                    <div className="flex items-center gap-2 text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                      <Phone aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span className="tabular-nums">
                        {cliente.telefono || "Sin teléfono"}
                      </span>
                    </div>
                    <div className="flex min-w-0 items-center gap-2 text-xs text-[#4B463E] dark:text-[#B4C0CE]">
                      <Mail aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">
                        {cliente.email || "Sin correo"}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default ClientesPage;
