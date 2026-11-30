import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { FlashToasts, type ToastItem } from "@/components/toast-stack";
import { LoginForm } from "@/app/admin/_components/login/login-form";

export default function AdminLoginPage() {
  const configured = Boolean(getSupabaseEnv());

  // Sign-in errors (wrong email or password, no access) are shown by the form itself, so only setup is flashed here.
  const toasts: ToastItem[] = [];
  if (!configured) {
    toasts.push({
      id: "env-missing",
      tone: "error",
      message: "Add the Supabase project URL and publishable key to .env.local to enable sign-in.",
    });
  }

  return (
    <main className="admin-login-wrap">
      <section className="admin-login-card">
        <Link className="admin-back-link" href="/">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to the website
        </Link>
        <p className="eyebrow">Netibo sa Samal</p>
        <h1>Owner and staff sign in</h1>
        <p>Use the email and password provided for your resort account.</p>
        <FlashToasts items={toasts} />
        <LoginForm configured={configured} />
      </section>
    </main>
  );
}
