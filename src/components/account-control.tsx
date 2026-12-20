import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

/** Header control that follows the session: "Sign in" for guests, email and "Sign out" otherwise. */
export function AccountControl() {
  const { t } = useI18n();
  const auth = useAuth();
  const navigate = useNavigate();

  if (!auth.ready) return <div className="h-8 w-20" aria-hidden="true" />;

  if (!auth.user) {
    return (
      <Button asChild variant="outline" size="sm">
        <Link to="/login">{t("nav.signIn")}</Link>
      </Button>
    );
  }

  return (
    <>
      <span
        className="hidden max-w-48 truncate text-sm text-muted-foreground lg:inline"
        title={t("nav.account", { email: auth.user.email })}
      >
        {auth.user.email}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          const { error } = await supabase.auth.signOut();
          if (error) {
            toast.error(t("err.auth"));
            return;
          }
          toast.success(t("login.signedOut"));
          void navigate({ to: "/login", replace: true });
        }}
      >
        <LogOut className="size-4" aria-hidden="true" />
        {t("nav.signOut")}
      </Button>
    </>
  );
}
