// Sign-in state for the whole app. One Supabase listener, started once from the root route.
import { useSyncExternalStore } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { setGarageUser } from "./garage-store";
import type { TKey } from "./i18n";

export interface AuthState {
  /** False until the saved session has been checked. */
  ready: boolean;
  user: { id: string; email: string } | null;
}

export const MIN_PASSWORD = 8;

const INITIAL: AuthState = { ready: false, user: null };
const listeners = new Set<() => void>();
let state: AuthState = INITIAL;
let started = false;

function apply(session: Session | null) {
  const user = session?.user ? { id: session.user.id, email: session.user.email ?? "" } : null;
  if (state.ready && state.user?.id === user?.id && state.user?.email === user?.email) return;
  state = { ready: true, user };
  listeners.forEach((l) => l());
  // Deferred: Supabase must not be queried from inside its own auth callback.
  setTimeout(() => setGarageUser(user?.id ?? null), 0);
}

export function startAuth() {
  if (started) return;
  started = true;
  supabase.auth.onAuthStateChange((_event, session) => apply(session));
  void supabase.auth
    .getSession()
    .then(({ data }) => apply(data.session))
    .catch(() => apply(null));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAuth(): AuthState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL,
  );
}

/** Where the confirmation email sends a new user back to. */
export const confirmRedirect = () => `${window.location.origin}/login`;

/** Turns a Supabase sign-in or sign-up failure into the message to show. */
export function authErrorKey(error: { code?: string | undefined; status?: number | undefined; name?: string }): TKey {
  switch (error.code) {
    case "invalid_credentials":
      return "err.credentials";
    case "email_not_confirmed":
      return "err.notConfirmed";
    case "user_already_exists":
    case "email_exists":
      return "err.emailTaken";
    case "weak_password":
      return "err.weakPassword";
    case "email_address_invalid":
    case "validation_failed":
      return "err.email";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "err.rateLimit";
    case "signup_disabled":
    case "email_provider_disabled":
      return "err.signupOff";
  }
  if (error.status === 429) return "err.rateLimit";
  if (error.name === "AuthRetryableFetchError" || error.status === 0) return "err.network";
  return "err.auth";
}
