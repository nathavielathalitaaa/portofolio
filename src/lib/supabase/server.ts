import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

export function assertAdminEmail(
  email?: string | null,
  adminEmailEnv: string | undefined = process.env.ADMIN_EMAIL
): string {
  const normalizedUserEmail = email?.trim().toLowerCase();
  const normalizedAdminEmail = adminEmailEnv?.trim().toLowerCase();

  if (
    !normalizedUserEmail ||
    !normalizedAdminEmail ||
    normalizedUserEmail !== normalizedAdminEmail
  ) {
    throw new Error("Unauthorized");
  }

  return normalizedUserEmail;
}

export async function createSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where setting cookies is a no-op
        }
      },
    },
  });
}

export async function requireAdminUser(): Promise<{ email: string }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    throw new Error("Unauthorized");
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Unauthorized");
  }

  const email = assertAdminEmail(user.email, process.env.ADMIN_EMAIL);
  return { email };
}
