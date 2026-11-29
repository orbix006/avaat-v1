'use server';

import { revalidatePath } from 'next/cache';
import { getUser, getUserRole } from '@/lib/auth';
import { createServerClient } from '@/lib/supabase/server';
import {
  DEFAULT_LEGAL_PAGES,
  LegalPageData,
  LegalPageSlug,
  getAllLegalPages,
  legalSettingKey,
} from '@/lib/legal-pages';

async function requireAdmin() {
  const role = await getUserRole();
  if (role !== 'admin' && role !== 'super_admin' && role !== 'Super Admin') {
    return null;
  }
  return await getUser();
}

export async function fetchLegalPagesAdmin(): Promise<{
  pages?: Record<LegalPageSlug, LegalPageData>;
  error?: string;
}> {
  try {
    const adminUser = await requireAdmin();
    if (!adminUser) {
      return { error: 'Unauthorized. Admin permissions required.' };
    }
    const pages = await getAllLegalPages();
    return { pages };
  } catch (err: any) {
    console.error('[FETCH LEGAL PAGES ERROR]:', err);
    return { error: err?.message || 'Failed to load legal pages.' };
  }
}

export async function saveLegalPage(
  slug: LegalPageSlug,
  input: { title: string; subtitle: string; content: string }
): Promise<{ success?: boolean; page?: LegalPageData; error?: string }> {
  try {
    const adminUser = await requireAdmin();
    if (!adminUser) {
      return { error: 'Unauthorized. Admin permissions required.' };
    }

    const title = input.title.trim();
    const subtitle = input.subtitle.trim();
    const content = input.content.trim();

    if (!title || !content) {
      return { error: 'Title and document content are required.' };
    }

    const now = new Date().toISOString();
    const supabase = createServerClient();

    let savedPrimary = false;
    let primaryErrorMsg: string | null = null;

    // 1. Primary save to dedicated site_legal_pages table
    const { error: tableError } = await (supabase
      .from('site_legal_pages' as any) as any)
      .upsert(
        {
          slug,
          title,
          subtitle,
          content,
          updated_by: adminUser.id,
          updated_at: now,
        },
        { onConflict: 'slug' }
      );

    if (!tableError) {
      savedPrimary = true;
    } else {
      primaryErrorMsg = tableError.message;
      console.warn('[SAVE LEGAL PAGE PRIMARY TABLE WARNING]:', tableError.message);
    }

    // 2. Mirror to site_settings so it persists even if site_legal_pages migration hasn't run yet
    const { error: settingsError } = await (supabase
      .from('site_settings' as any) as any)
      .upsert(
        {
          key: legalSettingKey(slug),
          value: JSON.stringify({ title, subtitle, content, updatedAt: now }),
          group_name: 'legal',
          label: title,
          updated_by: adminUser.id,
          updated_at: now,
        },
        { onConflict: 'key' }
      );

    if (!savedPrimary && settingsError) {
      return {
        error:
          primaryErrorMsg ||
          settingsError.message ||
          'Failed to save legal page to Supabase.',
      };
    }

    revalidatePath('/terms-and-conditions');
    revalidatePath('/privacy-policy');
    revalidatePath('/terms');
    revalidatePath('/privacy');
    revalidatePath('/admin/content');

    return {
      success: true,
      page: {
        slug,
        title,
        subtitle,
        content,
        updatedAt: now,
      },
    };
  } catch (err: any) {
    console.error('[SAVE LEGAL PAGE ERROR]:', err);
    return { error: err?.message || 'Failed to save legal page.' };
  }
}

export async function resetLegalPage(
  slug: LegalPageSlug
): Promise<{ success?: boolean; page?: LegalPageData; error?: string }> {
  const defaults = DEFAULT_LEGAL_PAGES[slug];
  return saveLegalPage(slug, {
    title: defaults.title,
    subtitle: defaults.subtitle,
    content: defaults.content,
  });
}
