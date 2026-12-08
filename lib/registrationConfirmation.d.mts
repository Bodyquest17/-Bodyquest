import type { SupabaseClient } from "@supabase/supabase-js";

type RegistrationCallback =
  | { kind: "none" }
  | { kind: "error" }
  | { kind: "code"; code: string }
  | { kind: "implicit"; accessToken: string };

export function cleanRegistrationCallbackPath(href: string): string | null;
export function readRegistrationCallback(search: string, hash: string): RegistrationCallback;
export function resolveRegistrationConfirmation(callback: RegistrationCallback, auth: SupabaseClient["auth"]): Promise<"none" | "error" | "ok">;
