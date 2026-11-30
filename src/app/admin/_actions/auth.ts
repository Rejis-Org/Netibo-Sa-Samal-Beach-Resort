"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { readText } from "@/app/admin/_lib/action-helpers";

// A failed sign-in returns its reason to the form (so the fields can turn red and the typed email stays).
// Only a successful sign-in redirects, to the dashboard.
export type LoginState = { error: "credentials" | "access" | "setup" } | null;

export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = readText(formData, "email", 254)?.toLowerCase();
  const password = formData.get("password");
  if (!email || typeof password !== "string" || password.length < 1 || password.length > 128) {
    return { error: "credentials" };
  }

  let supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    return { error: "setup" };
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "credentials" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    await supabase.auth.signOut();
    return { error: "credentials" };
  }

  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (!role || (role.role !== "owner" && role.role !== "staff")) {
    await supabase.auth.signOut();
    return { error: "access" };
  }

  redirect("/admin");
}

export async function logoutAction() {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  } finally {
    redirect("/admin/login");
  }
}
