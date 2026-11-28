import fs from 'fs';
import path from 'path';
import { WebsiteContent, DEFAULT_WEBSITE_CONTENT } from './content-types';
import { createServerClient } from './supabase/server';

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'content-store.json');

interface ContentStoreData {
  draft: WebsiteContent;
  published: WebsiteContent;
  version: number;
}

const INITIAL_STORE_DATA: ContentStoreData = {
  draft: DEFAULT_WEBSITE_CONTENT,
  published: DEFAULT_WEBSITE_CONTENT,
  version: 1,
};

/**
 * Deep merge helper to ensure any missing fields safely fall back to defaults
 */
function deepMerge<T extends object>(target: T, source: any): T {
  if (!source || typeof source !== 'object') return target;
  const output = { ...target } as any;
  for (const key of Object.keys(source)) {
    if (source[key] !== undefined && source[key] !== null) {
      if (typeof source[key] === 'object' && !Array.isArray(source[key]) && key in (target as any)) {
        output[key] = deepMerge((target as any)[key], source[key]);
      } else {
        output[key] = source[key];
      }
    }
  }
  return output;
}

/**
 * Read raw content store from JSON file
 */
export function readContentStore(): ContentStoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && parsed.published && parsed.draft) {
        return {
          draft: deepMerge(DEFAULT_WEBSITE_CONTENT, parsed.draft),
          published: deepMerge(DEFAULT_WEBSITE_CONTENT, parsed.published),
          version: parsed.version || 1,
        };
      }
    }
  } catch (err) {
    console.error('[CONTENT STORE READ ERROR]:', err);
  }

  writeContentStore(INITIAL_STORE_DATA);
  return INITIAL_STORE_DATA;
}

/**
 * Write content store to JSON file
 */
export function writeContentStore(data: ContentStoreData): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('[CONTENT STORE WRITE ERROR]:', err);
  }
}

/**
 * Flatten content object into key-value pairs for Supabase site_settings table
 */
function flattenToSettings(content: WebsiteContent): { key: string; value: string; group_name: string }[] {
  const settings: { key: string; value: string; group_name: string }[] = [];

  const addGroup = (groupName: string, obj: any) => {
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined && v !== null) {
        const valStr = typeof v === 'object' ? JSON.stringify(v) : String(v);
        settings.push({
          key: `${groupName}_${k}`,
          value: valStr,
          group_name: groupName,
        });
      }
    }
  };

  addGroup('hero', content.hero);
  addGroup('about', content.about);
  addGroup('services', content.services);
  addGroup('portfolio', content.portfolio);
  addGroup('process', content.process);
  addGroup('contact', content.contact);
  addGroup('nav', content.nav);
  addGroup('footer', content.footer);
  addGroup('seo', content.seo);

  return settings;
}

/**
 * Sync content to Supabase site_settings table if available
 */
async function syncToSupabase(content: WebsiteContent): Promise<void> {
  try {
    const supabase = createServerClient();
    if (!supabase) return;

    const flattened = flattenToSettings(content);
    // Batch upsert into site_settings
    await (supabase.from('site_settings' as any) as any).upsert(
      flattened.map((item) => ({
        key: item.key,
        value: item.value,
        group_name: item.group_name,
        updated_at: new Date().toISOString(),
      })),
      { onConflict: 'key' }
    );
  } catch (err) {
    console.warn('[SUPABASE SITE_SETTINGS SYNC EXCEPTION]:', err);
  }
}

/**
 * Get Published Content for public frontend rendering
 */
export async function getPublishedContent(): Promise<WebsiteContent> {
  const store = readContentStore();
  let baseContent = store.published;

  // Attempt reading overrides from Supabase site_settings if running on server
  if (typeof window === 'undefined') {
    try {
      const supabase = createServerClient();
      if (supabase) {
        const { data, error } = await (supabase.from('site_settings' as any) as any).select('*');
        if (!error && Array.isArray(data) && data.length > 0) {
          const map: Record<string, string> = {};
          data.forEach((r: any) => {
            if (r.key && r.value !== undefined) {
              map[r.key] = r.value;
            }
          });

          // Unflatten settings back into content sections if available
          const unflattened: any = { ...baseContent };
          for (const [fullKey, val] of Object.entries(map)) {
            const underscoreIdx = fullKey.indexOf('_');
            if (underscoreIdx > 0) {
              const group = fullKey.slice(0, underscoreIdx);
              const field = fullKey.slice(underscoreIdx + 1);
              if (unflattened[group] && typeof unflattened[group] === 'object') {
                try {
                  // If JSON parseable (e.g. steps or links)
                  if (val.startsWith('[') || val.startsWith('{')) {
                    unflattened[group][field] = JSON.parse(val);
                  } else {
                    unflattened[group][field] = val;
                  }
                } catch {
                  unflattened[group][field] = val;
                }
              }
            }
          }
          baseContent = deepMerge(DEFAULT_WEBSITE_CONTENT, unflattened);
        }
      }
    } catch (err) {
      console.warn('[GET PUBLISHED CONTENT SUPABASE FALLBACK]:', err);
    }
  }

  return baseContent;
}

/**
 * Get Draft Content for CMS Editor
 */
export async function getDraftContent(): Promise<WebsiteContent> {
  const store = readContentStore();
  return store.draft;
}

/**
 * Save draft changes in CMS
 */
export async function saveDraftStore(draft: WebsiteContent): Promise<WebsiteContent> {
  const store = readContentStore();
  const mergedDraft = deepMerge(store.draft, draft);
  mergedDraft.lastUpdated = new Date().toISOString();

  writeContentStore({
    ...store,
    draft: mergedDraft,
  });

  return mergedDraft;
}

/**
 * Publish changes from draft to live site and sync to Supabase
 */
export async function publishStore(contentToPublish?: WebsiteContent): Promise<WebsiteContent> {
  const store = readContentStore();
  const publishedContent = deepMerge(
    store.draft,
    contentToPublish || store.draft
  );
  publishedContent.lastUpdated = new Date().toISOString();

  writeContentStore({
    draft: publishedContent,
    published: publishedContent,
    version: (store.version || 1) + 1,
  });

  // Sync to database
  await syncToSupabase(publishedContent);

  return publishedContent;
}
