import { Link, createFileRoute } from "@tanstack/react-router";
import { Loader2, LogIn } from "lucide-react";
import { useState, type FormEvent } from "react";

import { AccessPoster } from "@/components/auth/access-poster";
import { getTurnstileSiteKey, Turnstile } from "@/components/auth/turnstile";
import { Chip } from "@/components/common/chip";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/lib/i18n";
import { useAuth } from "@/store/auth-store";

export const Route = createFileRoute("/acceso")({
  head: () => ({
    meta: [
      { title: t("Acceso — Orgrow") },
      { name: "description", content: t("Entra en tu cuenta de Orgrow para ver tus tareas.") },
      { property: "og:title", content: t("Acceso — Orgrow") },
      {
        property: "og:description",
        content: t("Entra en tu cuenta de Orgrow para ver tus tareas."),
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AccessPage,
});

type Mode = "signin" | "signup";

function AccessPage() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const captchaRequired = getTurnstileSiteKey() !== "";
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);

  function switchMode(next: Mode) {
    setMode(next);
    setConfirmPassword("");
    setError(null);
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) return;
    if (captchaRequired && !captchaToken) return;
    if (mode === "signup" && !nickname.trim()) return;
    if (mode === "signup" && !accepted) return;
    if (mode === "signup" && password !== confirmPassword) {
      setError(t("Las contraseñas no coinciden."));
      return;
    }

    setPending(true);
    setError(null);
    setNotice(null);

    try {
      if (mode === "signin") {
        const { error: signInError } = await signIn(
          cleanEmail,
          password,
          captchaToken ?? undefined,
        );
        // Si va bien, la puerta de la app redirige sola al dashboard.
        if (signInError) setError(signInError);
      } else {
        const { error: signUpError, needsConfirmation } = await signUp(
          cleanEmail,
          password,
          nickname,
          captchaToken ?? undefined,
        );
        if (signUpError) setError(signUpError);
        else if (needsConfirmation) {
          setNotice(t("Cuenta creada. Revisa tu correo y confirma el enlace para poder entrar."));
          setMode("signin");
        }
      }
    } finally {
      // Cada captcha vale una sola vez: se pide uno nuevo tras cada intento.
      if (captchaRequired) setCaptchaReset((n) => n + 1);
      setPending(false);
    }
  }

  const isSignup = mode === "signup";

  return (
    <div className="grid min-h-screen grid-cols-1 content-start gap-4 bg-background p-3 lg:grid-cols-2 lg:content-stretch">
      <AccessPoster />
      <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-6 px-3 py-6">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground">
            {isSignup ? t("Crear cuenta") : t("Entrar")}
          </h1>
          <p className="mt-2 text-base text-muted-foreground">
            {isSignup
              ? t("Crea tu cuenta para empezar a organizar tu día.")
              : t("Entra para ver tus tareas y tus notas.")}
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex gap-2">
            <Chip selected={!isSignup} onClick={() => switchMode("signin")}>
              {t("Entrar")}
            </Chip>
            <Chip selected={isSignup} onClick={() => switchMode("signup")}>
              {t("Crear cuenta")}
            </Chip>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="nickname">{t("¿Cómo te llamas?")}</Label>
                <Input
                  id="nickname"
                  type="text"
                  name="nickname"
                  autoComplete="nickname"
                  required
                  maxLength={40}
                  value={nickname}
                  onChange={(event) => setNickname(event.target.value)}
                  placeholder={t("Tu nombre, el que verás en la app")}
                  className="h-12 bg-card"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">{t("Email")}</Label>
              <Input
                id="email"
                type="email"
                name="email"
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t("tucorreo@ejemplo.com")}
                className="h-12 bg-card"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">{t("Contraseña")}</Label>
              <Input
                id="password"
                type="password"
                name="password"
                autoComplete={isSignup ? "new-password" : "current-password"}
                required
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={isSignup ? t("Al menos 6 caracteres") : t("Tu contraseña")}
                className="h-12 bg-card"
              />
            </div>

            {isSignup && (
              <div className="space-y-2">
                <Label htmlFor="confirm-password">{t("Repite la contraseña")}</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  name="confirm-password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder={t("Escríbela otra vez")}
                  aria-invalid={confirmPassword.length > 0 && confirmPassword !== password}
                  className="h-12 bg-card"
                />
                {confirmPassword.length > 0 && confirmPassword !== password && (
                  <p className="text-xs font-medium text-destructive">
                    {t("Las contraseñas no coinciden.")}
                  </p>
                )}
              </div>
            )}

            {isSignup && (
              <div className="flex items-start gap-3">
                <Checkbox
                  id="accept-legal"
                  checked={accepted}
                  onCheckedChange={(value) => setAccepted(value === true)}
                  className="mt-0.5"
                />
                <Label htmlFor="accept-legal" className="text-xs font-normal leading-relaxed">
                  {t("Tengo 14 años o más y acepto los")}{" "}
                  <Link to="/terminos" className="font-medium text-primary hover:underline">
                    {t("Términos de uso")}
                  </Link>{" "}
                  {t("y la")}{" "}
                  <Link to="/privacidad" className="font-medium text-primary hover:underline">
                    {t("Política de privacidad")}
                  </Link>
                  .
                </Label>
              </div>
            )}

            <Turnstile resetKey={captchaReset + (isSignup ? 1000 : 0)} onToken={setCaptchaToken} />

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
              >
                {error}
              </p>
            )}
            {notice && (
              <p
                role="status"
                className="rounded-xl bg-primary-soft px-3 py-2 text-sm font-medium text-primary"
              >
                {notice}
              </p>
            )}

            <Button
              type="submit"
              className="h-12 w-full text-base"
              disabled={
                pending ||
                !email.trim() ||
                !password ||
                (captchaRequired && !captchaToken) ||
                (isSignup && (!nickname.trim() || password !== confirmPassword || !accepted))
              }
            >
              {pending ? <Loader2 className="animate-spin" /> : <LogIn />}
              {isSignup ? t("Crear cuenta") : t("Entrar")}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          {t("Tus datos están separados de los de otras personas.")}{" "}
          <Link to="/privacidad" className="underline hover:text-foreground">
            {t("Privacidad")}
          </Link>
          {" · "}
          <Link to="/terminos" className="underline hover:text-foreground">
            {t("Términos")}
          </Link>
        </p>
      </div>
    </div>
  );
}
