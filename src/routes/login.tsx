import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Info } from "lucide-react";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/lib/i18n";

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

function Login() {
  const { t } = useI18n();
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
        <h1 className="text-3xl font-bold">{t("login.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("login.lead")}</p>

        <div className="mt-6 flex gap-3 rounded-lg border-2 border-signal bg-accent p-4 text-accent-foreground">
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-semibold">{t("login.demoTitle")}</p>
            <p className="mt-1 text-sm">{t("login.demoText")}</p>
          </div>
        </div>

        <form className="mt-6 grid gap-4 rounded-lg border bg-card p-6" onSubmit={(e) => e.preventDefault()}>
          <div className="grid gap-2">
            <Label htmlFor="login-email">{t("login.email")}</Label>
            <Input id="login-email" type="email" autoComplete="email" disabled />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="login-password">{t("login.password")}</Label>
            <Input id="login-password" type="password" autoComplete="current-password" disabled />
          </div>
          <Button type="submit" disabled>
            {t("login.submit")}
          </Button>
          <Button type="button" variant="outline" disabled>
            {t("login.register")}
          </Button>
        </form>

        <Button asChild size="lg" className="mt-6 w-full">
          <Link to="/dashboard">
            {t("login.continue")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </main>
    </div>
  );
}
