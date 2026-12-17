import { KeyboardEvent, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpCircle,
  Eye,
  EyeOff,
  Info,
  Loader2,
  Lock,
  Scissors,
  ShieldCheck,
  User,
  X,
} from "lucide-react";

import { WardrobeLogo } from "@/components/shared/WardrobeLogo";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { loginService } from "@/features/auth/services/auth.services";
import { useSessionStore } from "@/store/session.store";

const loginSchema = z.object({
  userNameOrEmail: z
    .string()
    .trim()
    .min(1, "Ingresa tu usuario o correo electrónico."),
  password: z.string().min(1, "Ingresa tu contraseña para continuar."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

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

  const [rememberSession, setRememberSession] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: {
      userNameOrEmail: import.meta.env.DEV ? "admin" : "",
      password: import.meta.env.DEV ? "Admin123!" : "",
    },
  });

  const handleCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
    if (typeof event.getModifierState === "function") {
      setCapsLockOn(event.getModifierState("CapsLock"));
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMessage("");
    setIsLoading(true);
    try {
      const response = await loginService({
        userNameOrEmail: values.userNameOrEmail,
        password: values.password,
      });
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
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F5EDE1] text-[#1E1B14] font-['Commissioner',sans-serif] antialiased">
      {/* Panel izquierdo: Identidad y contexto del taller */}
      <aside
        aria-label="Identidad del taller"
        className="lg:col-span-5 bg-brand-950 text-white flex flex-col justify-between px-6 py-6 lg:px-12 lg:py-8"
      >
        <header className="flex items-center justify-between gap-3">
          <WardrobeLogo size={52} showWordmark tone="light" />
          <span className="lg:hidden text-[11px] font-medium uppercase tracking-[0.08em] text-[#EAF1FF]">
            cm · Atelier
          </span>
        </header>

        <div className="hidden lg:flex flex-col gap-8 my-auto py-8">
          <h1 className="font-['Crimson_Pro',serif] text-[44px] leading-[50px] tracking-[-0.5px] font-medium text-white text-balance">
            Control de confección, medidas y entregas en un solo lugar.
          </h1>

          <dl className="flex flex-col border-t border-white/15">
            {ATELIER_SPECS.map((spec) => (
              <div
                key={spec.label}
                className="flex items-baseline justify-between gap-4 py-4 border-b border-white/15"
              >
                <dt className="text-[11px] leading-4 tracking-[0.8px] font-medium text-[#EAF1FF] uppercase shrink-0">
                  {spec.label}
                </dt>
                <dd className="text-[14px] leading-[21px] text-white text-right">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <footer className="hidden lg:flex items-center justify-between gap-4 pt-4">
          <span className="text-[13px] leading-[19px] text-[#EAF1FF]">
            Atelier Elmer · Sastrería
          </span>
          <span className="text-[13px] leading-[19px] text-[#EAF1FF]">
            Operación de taller
          </span>
        </footer>
      </aside>

      {/* Panel derecho: Formulario de inicio de sesión */}
      <main className="lg:col-span-7 atelier-grid-bg flex flex-col justify-between items-center px-4 py-8 sm:px-6 lg:px-12 lg:py-8">
        <div className="w-full max-w-md my-auto flex flex-col gap-4">
          <article className="w-full rounded-[16px] bg-white border border-[#CDC6BA]/60 shadow-[0_18px_40px_-16px_rgba(20,35,52,0.12)] overflow-hidden">
            {/* Encabezado de ficha */}
            <header className="px-6 sm:px-8 py-4 border-b border-[#CDC6BA]/40 flex items-center justify-between gap-3 bg-white">
              <div className="flex items-center gap-2">
                <Scissors
                  aria-hidden="true"
                  className="h-[18px] w-[18px] text-[#B4885D]"
                />
                <span className="text-[12px] leading-4 tracking-[0.6px] font-semibold text-[#4B463E] uppercase">
                  Ficha de acceso
                </span>
              </div>
              <span className="text-[11px] leading-4 tracking-[0.8px] font-medium text-[#4B463E] uppercase">
                Atelier Elmer
              </span>
            </header>

            {/* Cuerpo del formulario */}
            <div className="p-6 sm:p-8 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h2 className="font-['Crimson_Pro',serif] text-[28px] leading-[34px] lg:text-[34px] lg:leading-[40px] tracking-[-0.25px] font-semibold text-[#254D70]">
                  Iniciar sesión
                </h2>
                <p className="text-[14px] leading-[21px] text-[#4B463E]">
                  Accede con tu usuario para gestionar pedidos, medidas y avance.
                </p>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-[10px] border border-[#BA1A1A]/30 bg-[#FFDAD6] px-4 py-3 text-[#410002]"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="h-5 w-5 text-[#BA1A1A] shrink-0 mt-0.5"
                  />
                  <span className="text-[13px] leading-[19px] flex-1">
                    {errorMessage}
                  </span>
                </div>
              )}

              {showForgotHelp && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-[10px] border border-[#CDC6BA] bg-[#FBF3E6] px-4 py-3 text-[#1E1B14]"
                >
                  <Info
                    aria-hidden="true"
                    className="h-5 w-5 text-[#7C5730] shrink-0 mt-0.5"
                  />
                  <span className="text-[13px] leading-[19px] flex-1">
                    Por seguridad del taller, solicita el restablecimiento de tu
                    contraseña al administrador en turno.
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowForgotHelp(false)}
                    aria-label="Cerrar aviso de recuperación"
                    className="text-[#4B463E] hover:text-[#1E1B14] shrink-0 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334]"
                  >
                    <X aria-hidden="true" className="h-[18px] w-[18px]" />
                  </button>
                </div>
              )}

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  noValidate
                  className="flex flex-col gap-5"
                >
                  <FormField
                    control={form.control}
                    name="userNameOrEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[14px] font-semibold text-[#1E1B14]">
                          Usuario o correo
                        </FormLabel>
                        <div className="relative flex items-center">
                          <User
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3 h-5 w-5 text-[#4B463E]"
                          />
                          <FormControl>
                            <Input
                              {...field}
                              type="text"
                              autoComplete="username"
                              placeholder="ej. admin o admin@wardrobe.local"
                              onChange={(e) => {
                                field.onChange(e);
                                if (errorMessage) setErrorMessage("");
                              }}
                              className="h-auto rounded-[10px] border-[#CDC6BA] bg-white py-3 pl-10 pr-4 text-[14px] leading-[21px] text-[#1E1B14]"
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[14px] font-semibold text-[#1E1B14]">
                          Contraseña
                        </FormLabel>
                        <div className="relative flex items-center">
                          <Lock
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3 h-5 w-5 text-[#4B463E]"
                          />
                          <FormControl>
                            <Input
                              {...field}
                              type={showPassword ? "text" : "password"}
                              autoComplete="current-password"
                              placeholder="Ingresa tu contraseña"
                              onChange={(e) => {
                                field.onChange(e);
                                if (errorMessage) setErrorMessage("");
                              }}
                              onKeyDown={handleCapsLock}
                              onKeyUp={handleCapsLock}
                              onBlur={() => {
                                field.onBlur();
                                setCapsLockOn(false);
                              }}
                              className="h-auto rounded-[10px] border-[#CDC6BA] bg-white py-3 pl-10 pr-11 text-[14px] leading-[21px] text-[#1E1B14]"
                            />
                          </FormControl>
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword
                                ? "Ocultar contraseña"
                                : "Mostrar contraseña"
                            }
                            aria-pressed={showPassword}
                            className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#4B463E] transition-colors hover:bg-[#EFE7DB] hover:text-[#1E1B14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334]"
                          >
                            {showPassword ? (
                              <EyeOff aria-hidden="true" className="h-5 w-5" />
                            ) : (
                              <Eye aria-hidden="true" className="h-5 w-5" />
                            )}
                          </button>
                        </div>

                        {capsLockOn && (
                          <span className="flex items-center gap-1 text-[13px] leading-[19px] text-[#7C5730]">
                            <ArrowUpCircle aria-hidden="true" className="h-4 w-4" />
                            <span>Bloq Mayús está activado.</span>
                          </span>
                        )}

                        <FormMessage />
                      </FormItem>
                    )}
                  />

                {/* Opciones */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberSession}
                      onChange={(e) => setRememberSession(e.target.checked)}
                      className="h-4 w-4 rounded-[4px] border-[#CDC6BA] accent-[#142334] focus:ring-2 focus:ring-[#142334]"
                    />
                    <span className="text-[13px] leading-[19px] text-[#4B463E]">
                      Mantener sesión iniciada
                    </span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowForgotHelp(true)}
                    className="inline-flex items-center justify-center rounded-[6px] px-1.5 py-1 text-[14px] leading-5 font-semibold text-[#7C5730] transition-colors hover:bg-[#FFEEE0] hover:text-[#472A06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C5730]"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>

                {/* Acción principal */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#142334] text-white px-6 py-3 text-[14px] leading-5 font-semibold transition-colors hover:bg-[#1E3148] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#142334] focus-visible:ring-offset-2 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <Loader2
                        aria-hidden="true"
                        className="h-[18px] w-[18px] animate-spin"
                      />
                      <span>Ingresando al taller…</span>
                    </>
                  ) : (
                    <>
                      <span>Ingresar al taller</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="h-[18px] w-[18px]"
                      />
                    </>
                  )}
                </button>
              </form>
              </Form>
            </div>
          </article>
        </div>

        {/* Nota de seguridad al pie */}
        <footer className="w-full max-w-md pt-4 flex items-center justify-center lg:justify-start gap-1.5 text-[#4B463E]">
          <ShieldCheck aria-hidden="true" className="h-4 w-4" />
          <span className="text-[13px] leading-[19px]">
            Acceso restringido al personal autorizado del taller.
          </span>
        </footer>
      </main>
    </div>
  );
};

export default LoginPage;
