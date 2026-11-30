"use client";

import { useActionState, useEffect, useState, type FormEvent } from "react";
import { CircleExclamationPoint } from "lucide-react";
import { loginAction, type LoginState } from "@/app/admin/_actions/auth";
import { ToastStack, type ToastItem } from "@/components/toast-stack";

// If signing in takes longer than this, tell the admin why they are still waiting.
const SLOW_AFTER_MS = 4000;

export function LoginForm({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, null);
  const [email, setEmail] = useState("");
  const [editedFor, setEditedFor] = useState<LoginState>(null);
  const [closedFor, setClosedFor] = useState<LoginState>(null);
  const [slow, setSlow] = useState(false);
  const [slowClosed, setSlowClosed] = useState(false);
  const [offline, setOffline] = useState(false);

  // The red fields clear as soon as the admin edits either field, and come back on the next failed attempt.
  const invalid = state?.error === "credentials" && editedFor !== state && !pending;

  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => {
      window.clearTimeout(timer);
      setSlow(false);
      setSlowClosed(false);
    };
  }, [pending]);

  useEffect(() => {
    const back = () => setOffline(false);
    window.addEventListener("online", back);
    return () => window.removeEventListener("online", back);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    // Without internet the request would only fail, so say so instead of sending it.
    if (!navigator.onLine) {
      event.preventDefault();
      setOffline(true);
      return;
    }
    setOffline(false);
  }

  const toasts: ToastItem[] = [];
  if (!pending && state?.error === "access" && closedFor !== state) {
    toasts.push({
      id: "access",
      tone: "warning",
      message: "This account does not have resort admin access. Ask the owner to add your account.",
    });
  }
  if (!pending && state?.error === "setup" && closedFor !== state) {
    toasts.push({
      id: "setup",
      tone: "error",
      message: "Supabase is not configured yet. Ask your developer to finish setup.",
    });
  }
  if (offline) {
    toasts.push({
      id: "offline",
      tone: "warning",
      message: "You appear to be offline. Check your internet connection, then sign in again.",
    });
  }
  if (pending && slow && !slowClosed) {
    toasts.push({
      id: "slow",
      tone: "warning",
      message:
        "Signing in is taking longer than usual. Your internet connection or the server may be slow. Please wait and do not close this page.",
    });
  }

  function dismiss(id: string) {
    if (id === "offline") setOffline(false);
    else if (id === "slow") setSlowClosed(true);
    else setClosedFor(state);
  }

  return (
    <>
      <ToastStack items={toasts} onDismiss={dismiss} />
      <form action={formAction} onSubmit={onSubmit} className="admin-form admin-login-form" aria-busy={pending}>
        <label className={invalid ? "admin-field-invalid" : undefined}>
          Email
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
            maxLength={254}
            disabled={!configured}
            readOnly={pending}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setEditedFor(state);
            }}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? "login-error" : undefined}
          />
        </label>
        <label className={invalid ? "admin-field-invalid" : undefined}>
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            maxLength={128}
            disabled={!configured}
            readOnly={pending}
            onChange={() => setEditedFor(state)}
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? "login-error" : undefined}
          />
        </label>
        {invalid && (
          <p id="login-error" className="admin-field-error" role="alert">
            <CircleExclamationPoint size={18} aria-hidden="true" />
            <span>Incorrect email or password. Check both and try again.</span>
          </p>
        )}
        <button
          className={pending ? "button button-blue is-loading" : "button button-blue"}
          type="submit"
          disabled={!configured || pending}
        >
          {pending ? (
            <>
              <span className="login-spinner" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>
    </>
  );
}
