import { createServerClient } from './supabase/server';
import {
  DEFAULT_LEGAL_PAGES,
  LegalPageData,
  LegalPageSlug,
  legalSettingKey,
} from './legal-types';

export type { LegalPageData, LegalPageSlug };
export { DEFAULT_LEGAL_PAGES, legalSettingKey };

export async function getLegalPage(slug: LegalPageSlug): Promise<LegalPageData> {
  const fallback = DEFAULT_LEGAL_PAGES[slug];

  try {
    const supabase = createServerClient();
    if (!supabase) return fallback;

    // Primary storage: dedicated site_legal_pages table
    const { data, error } = await (supabase.from('site_legal_pages' as any) as any)
      .select('slug, title, subtitle, content, updated_at')
      .eq('slug', slug)
      .maybeSingle();

    if (!error && data && data.content) {
      return {
        slug,
        title: data.title || fallback.title,
        subtitle: data.subtitle ?? fallback.subtitle,
        content: data.content,
        updatedAt: data.updated_at || fallback.updatedAt,
      };
    }

    // Fallback storage: site_settings table (group_name = 'legal')
    const { data: settingRow, error: settingError } = await (supabase
      .from('site_settings' as any) as any)
      .select('value, updated_at')
      .eq('key', legalSettingKey(slug))
      .maybeSingle();

    if (!settingError && settingRow?.value) {
      try {
        const parsed = JSON.parse(settingRow.value);
        if (parsed && typeof parsed.content === 'string') {
          return {
            slug,
            title: parsed.title || fallback.title,
            subtitle: parsed.subtitle ?? fallback.subtitle,
            content: parsed.content,
            updatedAt: settingRow.updated_at || parsed.updatedAt || fallback.updatedAt,
          };
        }
      } catch {
        // Ignore malformed JSON and use fallback
      }
    }
  } catch (err) {
    console.warn(`[LEGAL PAGE FETCH FALLBACK] (${slug}):`, err);
  }

  return fallback;
}

export async function getAllLegalPages(): Promise<Record<LegalPageSlug, LegalPageData>> {
  const [terms, privacy] = await Promise.all([
    getLegalPage('terms-and-conditions'),
    getLegalPage('privacy-policy'),
  ]);

  return {
    'terms-and-conditions': terms,
    'privacy-policy': privacy,
  };
}
