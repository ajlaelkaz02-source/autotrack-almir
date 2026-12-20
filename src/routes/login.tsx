import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { authErrorKey, confirmRedirect, MIN_PASSWORD, useAuth } from "@/lib/auth";
import { useI18n, type TKey } from "@/lib/i18n";

const title = "Prijava — AutoTrack";
const description =
  "Prijava na AutoTrack, evidenciju održavanja vozila. Sign in to AutoTrack, the vehicle maintenance log.";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

const emailSchema = z.email().max(255);

function Login() {
  const { t } = useI18n();
  const auth = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<TKey | null>(null);
  const [busy, setBusy] = useState(false);
  /** The address a confirmation link was sent to, while we wait for it to be opened. */
  const [pending, setPending] = useState("");

  const signedIn = auth.user !== null;
  useEffect(() => {
    if (signedIn) void navigate({ to: "/dashboard", replace: true });
  }, [signedIn, navigate]);

  function switchMode(next: "signIn" | "signUp") {
    setMode(next);
    setError(null);
    setPassword("");
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedEmail = emailSchema.safeParse(email.trim());
    if (!parsedEmail.success) {
      setError("err.email");
      return;
    }
    if (password === "") {
      setError("err.passwordRequired");
      return;
    }
    if (mode === "signUp" && password.length < MIN_PASSWORD) {
      setError("err.passwordShort");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      if (mode === "signIn") {
        const { error: failure } = await supabase.auth.signInWithPassword({
          email: parsedEmail.data,
          password,
        });
        if (failure) {
          if (failure.code === "email_not_confirmed") setPending(parsedEmail.data);
          setError(authErrorKey(failure));
          return;
        }
        toast.success(t("login.welcome"));
      } else {
        const { data, error: failure } = await supabase.auth.signUp({
          email: parsedEmail.data,
          password,
          options: { emailRedirectTo: confirmRedirect() },
        });
        if (failure) {
          setError(authErrorKey(failure));
          return;
        }
        if (data.session) {
          toast.success(t("login.welcome"));
        } else {
          // No session yet: the account exists only once the emailed link is opened.
          setPending(parsedEmail.data);
          switchMode("signIn");
        }
      }
    } catch {
      setError("err.network");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    try {
      const { error: failure } = await supabase.auth.resend({
        type: "signup",
        email: pending,
        options: { emailRedirectTo: confirmRedirect() },
      });
      if (failure) toast.error(t(authErrorKey(failure)));
      else toast.success(t("login.resent"));
    } catch {
      toast.error(t("err.network"));
    } finally {
      setBusy(false);
    }
  }

  const registering = mode === "signUp";

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-4">
        <Link to="/" className="flex items-center gap-2">
          <Logo />
          <span className="font-display text-lg font-bold tracking-tight">AutoTrack</span>
        </Link>
        <div className="ml-auto">
          <LanguageSwitch />
        </div>
      </header>

      <main className="mx-auto w-full max-w-md flex-1 px-4 py-10">
        <h1 className="text-3xl font-bold">{t(registering ? "login.registerTitle" : "login.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("login.lead")}</p>

        {pending && (
          <div
            role="status"
            className="mt-6 flex gap-3 rounded-lg border-2 border-signal bg-accent p-4 text-accent-foreground"
          >
            <MailCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-semibold">{t("login.checkTitle")}</p>
              <p className="mt-1 text-sm break-words">{t("login.checkText", { email: pending })}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                disabled={busy}
                onClick={resend}
              >
                {t("login.resend")}
              </Button>
            </div>
          </div>
        )}

        <form className="mt-6 grid gap-4 rounded-lg border bg-card p-6" onSubmit={onSubmit} noValidate>
          <div className="grid gap-2">
            <Label htmlFor="login-email">{t("login.email")}</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              maxLength={255}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="login-password">{t("login.password")}</Label>
            <Input
              id="login-password"
              type="password"
              autoComplete={registering ? "new-password" : "current-password"}
              maxLength={72}
              aria-describedby={registering ? "login-password-hint" : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {registering && (
              <p id="login-password-hint" className="text-sm text-muted-foreground">
                {t("login.passwordHint", { min: MIN_PASSWORD })}
              </p>
            )}
          </div>
          {error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {t(error, { min: MIN_PASSWORD })}
            </p>
          )}
          <Button type="submit" disabled={busy}>
            {t(registering ? "login.registerSubmit" : "login.submit")}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => switchMode(registering ? "signIn" : "signUp")}
          >
            {t(registering ? "login.haveAccount" : "login.register")}
          </Button>
        </form>

        <Button asChild size="lg" variant="outline" className="mt-6 w-full">
          <Link to="/dashboard">
            {t("login.continue")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
        <p className="mt-2 text-center text-sm text-muted-foreground">{t("login.guestNote")}</p>
      </main>
    </div>
  );
}
