import { createClient } from '@supabase/supabase-js';
import { Database } from '@/types/database';

/**
 * Server-only Supabase client authenticated with SUPABASE_SERVICE_ROLE_KEY.
 * Never import this module into client components.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Paginates auth.admin.listUsers() to verify whether an email is already registered.
 */
export async function adminUserExistsByEmail(
  supabaseAdmin: NonNullable<ReturnType<typeof createAdminClient>>,
  email: string
): Promise<boolean> {
  const target = email.trim().toLowerCase();
  const perPage = 1000;
  let page = 1;

  while (true) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw error;
    }

    const users = data?.users || [];
    if (users.some((u) => u.email?.toLowerCase() === target)) {
      return true;
    }

    if (users.length < perPage) {
      return false;
    }

    page += 1;
  }
}
