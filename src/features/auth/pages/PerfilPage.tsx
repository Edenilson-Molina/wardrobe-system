import { useEffect, useState } from "react";
import { CheckCircle2, KeyRound, Loader2, Shield, User } from "lucide-react";
import { z } from "zod";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  changeMyPasswordService,
  updateMyProfileService,
} from "@/features/auth/services/auth.services";
import { useSessionStore } from "@/store/session.store";
import { getApiErrorMessage } from "@/utils/apiError";

const perfilSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio.")
    .max(150, "Máximo 150 caracteres."),
  lastName: z
    .string()
    .trim()
    .min(1, "El apellido es obligatorio.")
    .max(150, "Máximo 150 caracteres."),
  userName: z
    .string()
    .trim()
    .min(3, "El usuario debe tener al menos 3 caracteres.")
    .max(150, "Máximo 150 caracteres.")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Solo se permiten letras, números, punto, guion o guion bajo."
    ),
  email: z
    .string()
    .trim()
    .min(1, "El correo es obligatorio.")
    .email("Ingresa un correo electrónico válido.")
    .max(150, "Máximo 150 caracteres."),
});

const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Ingresa tu contraseña actual."),
    newPassword: z
      .string()
      .min(6, "La nueva contraseña debe tener al menos 6 caracteres."),
    confirmPassword: z.string().min(1, "Confirma la nueva contraseña."),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

const PerfilPage = () => {
  const user = useSessionStore((state) => state.user);
  const roles = useSessionStore((state) => state.roles);
  const token = useSessionStore((state) => state.token);
  const login = useSessionStore((state) => state.login);

  const [name, setName] = useState(user?.name ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [userName, setUserName] = useState(user?.userName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileApiError, setProfileApiError] = useState("");
  const [profileSaved, setProfileSaved] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdErrors, setPwdErrors] = useState<Record<string, string>>({});
  const [pwdApiError, setPwdApiError] = useState("");
  const [pwdSaved, setPwdSaved] = useState(false);
  const [isSavingPwd, setIsSavingPwd] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setLastName(user.lastName);
    setUserName(user.userName);
    setEmail(user.email);
  }, [user]);

  const initials = user
    ? `${user.name?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() ||
      user.userName.slice(0, 2).toUpperCase()
    : "AE";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileApiError("");
    setProfileSaved(false);

    const parsed = perfilSchema.safeParse({ name, lastName, userName, email });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setProfileErrors(next);
      return;
    }

    setProfileErrors({});
    try {
      setIsSavingProfile(true);
      const { data } = await updateMyProfileService(parsed.data);
      if (token) {
        login({
          token,
          user: {
            id: data.id,
            name: data.name,
            lastName: data.lastName,
            email: data.email,
            userName: data.userName,
          },
          roles: data.roles,
          permissions: data.permissions,
        });
      }
      setProfileSaved(true);
    } catch (error) {
      setProfileApiError(
        getApiErrorMessage(error, "No fue posible actualizar tu perfil.")
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdApiError("");
    setPwdSaved(false);

    const parsed = passwordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!next[key]) next[key] = issue.message;
      }
      setPwdErrors(next);
      return;
    }

    setPwdErrors({});
    try {
      setIsSavingPwd(true);
      await changeMyPasswordService({
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwdSaved(true);
    } catch (error) {
      setPwdApiError(
        getApiErrorMessage(error, "No fue posible actualizar tu contraseña.")
      );
    } finally {
      setIsSavingPwd(false);
    }
  };

  return (
    <div className="animate-atelier-enter mx-auto flex w-full max-w-4xl flex-col gap-6 pb-10">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-14 w-14 border border-[#CDC6BA]/70 dark:border-[#2B3B4E]">
            <AvatarFallback className="bg-[#142334] text-base font-semibold text-white dark:bg-[#264363]">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="mb-0.5 inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.08em] text-[#7C5730] dark:text-[#EEBD8E]">
              <User className="h-3.5 w-3.5" />
              <span>Mi cuenta</span>
            </div>
            <h1 className="font-['Crimson_Pro',serif] text-[28px] font-semibold leading-tight tracking-tight text-[#254D70] dark:text-[#EDF2F7] lg:text-[32px]">
              {user ? `${user.name} ${user.lastName}`.trim() : "Mi perfil"}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {roles.map((r) => (
                <Badge
                  key={r}
                  variant="outline"
                  className="border-[#CDC6BA] bg-white text-[11px] text-[#142334] dark:border-[#2B3B4E] dark:bg-[#111C2B] dark:text-[#EEBD8E]"
                >
                  <Shield className="mr-1 h-3 w-3" />
                  {r}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] lg:col-span-7">
          <CardHeader>
            <CardTitle className="font-['Crimson_Pro',serif] text-xl font-semibold text-[#142334] dark:text-[#EDF2F7]">
              Datos personales y acceso
            </CardTitle>
            <CardDescription>
              Actualiza tu nombre, usuario y correo electrónico.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => void handleSaveProfile(e)}
              className="space-y-4"
            >
              {profileApiError && (
                <ErrorBanner
                  message={profileApiError}
                  onDismiss={() => setProfileApiError("")}
                />
              )}
              {profileSaved && (
                <div className="flex items-center gap-2 rounded-xl border border-[#1F6E43]/40 bg-[#1F6E43]/10 px-3.5 py-2.5 text-sm text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Tus datos fueron actualizados correctamente.</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="me-name">Nombre *</Label>
                  <Input
                    id="me-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(profileErrors.name)}
                  />
                  {profileErrors.name && (
                    <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {profileErrors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="me-lastname">Apellido *</Label>
                  <Input
                    id="me-lastname"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    aria-invalid={Boolean(profileErrors.lastName)}
                  />
                  {profileErrors.lastName && (
                    <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {profileErrors.lastName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="me-username">Usuario *</Label>
                  <Input
                    id="me-username"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    aria-invalid={Boolean(profileErrors.userName)}
                  />
                  {profileErrors.userName && (
                    <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {profileErrors.userName}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="me-email">Correo electrónico *</Label>
                  <Input
                    id="me-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={Boolean(profileErrors.email)}
                  />
                  {profileErrors.email && (
                    <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                      {profileErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isSavingProfile}
                  className="gap-2"
                >
                  {isSavingProfile && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Guardar cambios
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-[#CDC6BA]/60 bg-white dark:border-[#2B3B4E]/60 dark:bg-[#111C2B] lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-['Crimson_Pro',serif] text-xl font-semibold text-[#142334] dark:text-[#EDF2F7]">
              <KeyRound className="h-4 w-4 text-[#7C5730] dark:text-[#EEBD8E]" />
              Seguridad
            </CardTitle>
            <CardDescription>
              Cambia tu contraseña de acceso cuando lo necesites.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => void handleSavePassword(e)}
              className="space-y-4"
            >
              {pwdApiError && (
                <ErrorBanner
                  message={pwdApiError}
                  onDismiss={() => setPwdApiError("")}
                />
              )}
              {pwdSaved && (
                <div className="flex items-center gap-2 rounded-xl border border-[#1F6E43]/40 bg-[#1F6E43]/10 px-3.5 py-2.5 text-sm text-[#1F6E43] dark:border-[#3DA86E]/40 dark:bg-[#1F6E43]/20 dark:text-[#7CE0A6]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Contraseña actualizada correctamente.</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="me-pwd-cur">Contraseña actual *</Label>
                <Input
                  id="me-pwd-cur"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  autoComplete="current-password"
                  aria-invalid={Boolean(pwdErrors.currentPassword)}
                />
                {pwdErrors.currentPassword && (
                  <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                    {pwdErrors.currentPassword}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="me-pwd-new">Nueva contraseña *</Label>
                <Input
                  id="me-pwd-new"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  aria-invalid={Boolean(pwdErrors.newPassword)}
                />
                {pwdErrors.newPassword && (
                  <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                    {pwdErrors.newPassword}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="me-pwd-conf">Confirmar contraseña *</Label>
                <Input
                  id="me-pwd-conf"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  aria-invalid={Boolean(pwdErrors.confirmPassword)}
                />
                {pwdErrors.confirmPassword && (
                  <p className="text-xs text-[#BA1A1A] dark:text-[#FFB4AB]">
                    {pwdErrors.confirmPassword}
                  </p>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={isSavingPwd} className="gap-2">
                  {isSavingPwd && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Actualizar contraseña
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PerfilPage;
