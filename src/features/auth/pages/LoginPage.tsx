import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Scissors,
  User,
} from "lucide-react";

import { WardrobeLogo } from "@/components/shared/WardrobeLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginService } from "@/features/auth/services/auth.services";
import { useSessionStore } from "@/store/session.store";

const ATELIER_SPECS = [
  { label: "Unidad de medida", value: "Centímetros (cm)" },
  {
    label: "Flujo de prenda",
    value: "Corte · Costura · Prueba · Ajustes · Revisión",
  },
  { label: "Catálogo base", value: "Pantalón y Camisa" },
];

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useSessionStore();

  const [userNameOrEmail, setUserNameOrEmail] = useState(
    import.meta.env.DEV ? "admin" : ""
  );
  const [password, setPassword] = useState(
    import.meta.env.DEV ? "Admin123!" : ""
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsLoading(true);

    try {
      const response = await loginService({ userNameOrEmail, password });
      const { accessToken, user } = response.data;

      if (!accessToken || !user) {
        throw new Error("Respuesta de login inválida");
      }

      login({
        user: {
          id: user.id,
          name: user.name,
          lastName: user.lastName,
          email: user.email,
          userName: user.userName,
        },
        roles: user.roles,
        permissions: user.permissions,
        token: accessToken,
      });

      navigate("/", { replace: true });
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      setErrorMessage(
        "No fue posible iniciar sesión. Verifica tu usuario y contraseña."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen w-full bg-background text-foreground lg:grid-cols-12">
      {/* Columna editorial: ficha técnica del taller */}
      <aside
        aria-label="Identidad del taller"
        className="hidden flex-col justify-between border-r border-[#14293B]/15 bg-[#16293B] p-12 text-[#EFE4D2] lg:col-span-5 lg:flex"
      >
        <header>
          <WardrobeLogo size={44} showWordmark tone="light" />
        </header>

        <div className="my-auto max-w-md space-y-8">
          <h1 className="font-serif text-4xl font-normal leading-[1.15] tracking-tight text-[#EFE4D2]">
            Control de confección, medidas y entregas en un solo lugar.
          </h1>

          <dl className="divide-y divide-[#EFE4D2]/15 border-y border-[#EFE4D2]/15">
            {ATELIER_SPECS.map((spec) => (
              <div
                key={spec.label}
                className="flex items-baseline justify-between gap-4 py-3.5 text-sm"
              >
                <dt className="text-xs uppercase tracking-[0.14em] text-[#EFE4D2]/60">
                  {spec.label}
                </dt>
                <dd className="text-right font-medium text-[#EFE4D2]/95">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <footer className="flex items-center justify-between text-xs text-[#EFE4D2]/55">
          <span>Wardrobe · Sastrería</span>
          <span>Operación de taller</span>
        </footer>
      </aside>

      {/* Columna operativa: lienzo con cuadrícula sutil de patronaje y ficha de acceso */}
      <section
        aria-labelledby="login-heading"
        className="relative flex flex-col justify-between px-5 py-8 sm:px-10 lg:col-span-7 lg:px-16 lg:py-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(22, 41, 59, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(22, 41, 59, 0.04) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      >
        <header className="lg:hidden">
          <WardrobeLogo size={40} showWordmark tone="dark" />
        </header>

        <article className="mx-auto my-auto w-full max-w-md overflow-hidden rounded-xl border border-[#16293B]/15 bg-card shadow-[0_18px_45px_-20px_rgba(22,41,59,0.22)]">
          {/* Borde superior tipo etiqueta de sastrería */}
          <div className="flex items-center justify-between border-b border-dashed border-[#16293B]/15 bg-[#16293B]/[0.03] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#16293B]/75 sm:px-9">
            <span className="inline-flex items-center gap-2">
              <Scissors aria-hidden="true" className="h-3.5 w-3.5 text-[#B8863B]" />
              Ficha de acceso
            </span>
            <span>Taller Wardrobe</span>
          </div>

          <div className="p-7 sm:p-9">
            <header className="mb-7 space-y-1.5">
              <h2
                id="login-heading"
                className="font-serif text-3xl font-normal tracking-tight text-card-foreground"
              >
                Iniciar sesión
              </h2>
              <p className="text-sm text-muted-foreground">
                Accede con tu usuario para gestionar pedidos, medidas y avance.
              </p>
            </header>

            <form onSubmit={onSubmit} className="space-y-5">
              <fieldset disabled={isLoading} className="space-y-4 border-0 p-0">
                <legend className="sr-only">Credenciales de acceso</legend>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="userNameOrEmail"
                    className="text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    Usuario o correo
                  </Label>
                  <div className="relative">
                    <User
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      id="userNameOrEmail"
                      name="userNameOrEmail"
                      type="text"
                      placeholder="admin o admin@wardrobe.local"
                      autoComplete="username"
                      value={userNameOrEmail}
                      onChange={(event) => setUserNameOrEmail(event.target.value)}
                      className="h-11 rounded-lg border-foreground/15 bg-background/45 pl-10 shadow-none transition-colors focus-visible:border-[#16293B] focus-visible:bg-card focus-visible:ring-1 focus-visible:ring-[#16293B]"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="password"
                    className="text-xs font-semibold uppercase tracking-wider text-foreground/80"
                  >
                    Contraseña
                  </Label>
                  <div className="relative">
                    <Lock
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      className="h-11 rounded-lg border-foreground/15 bg-background/45 pl-10 pr-11 shadow-none transition-colors focus-visible:border-[#16293B] focus-visible:bg-card focus-visible:ring-1 focus-visible:ring-[#16293B]"
                      required
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1.5 top-1/2 h-8 w-8 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      onClick={() => setShowPassword((prevState) => !prevState)}
                      aria-label={
                        showPassword
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                      aria-pressed={showPassword}
                    >
                      {showPassword ? (
                        <EyeOff aria-hidden="true" className="h-4 w-4" />
                      ) : (
                        <Eye aria-hidden="true" className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </fieldset>

              {errorMessage && (
                <output
                  role="alert"
                  className="block rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
                >
                  {errorMessage}
                </output>
              )}

              <Button
                type="submit"
                className="h-11 w-full rounded-lg bg-[#16293B] text-[#EFE4D2] shadow-sm transition-colors hover:bg-[#1F3A52]"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                    Ingresando...
                  </>
                ) : (
                  <>
                    Ingresar al taller
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </article>

        <footer className="text-center text-xs text-muted-foreground lg:text-left">
          Acceso restringido al personal autorizado del taller.
        </footer>
      </section>
    </main>
  );
};

export default LoginPage;
