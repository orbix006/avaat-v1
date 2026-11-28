'use server';

import { revalidatePath } from 'next/cache';
import { getUserRole } from '../auth';
import {
  WebsiteContent,
  DEFAULT_WEBSITE_CONTENT
} from '@/lib/content-types';
import {
  readContentStore,
  saveDraftStore,
  publishStore,
} from '@/lib/content-store';

/**
 * Fetch both draft and published content for the CMS admin interface
 */
export async function fetchCMSContent(): Promise<{
  draft: WebsiteContent;
  published: WebsiteContent;
  error?: string;
}> {
  try {
    const role = await getUserRole();
    if (role !== 'admin' && role !== 'super_admin') {
      return {
        draft: DEFAULT_WEBSITE_CONTENT,
        published: DEFAULT_WEBSITE_CONTENT,
        error: 'Unauthorized access',
      };
    }

    const store = readContentStore();
    return {
      draft: store.draft,
      published: store.published,
    };
  } catch (err: any) {
    console.error('[FETCH CMS CONTENT ERROR]:', err);
    return {
      draft: DEFAULT_WEBSITE_CONTENT,
      published: DEFAULT_WEBSITE_CONTENT,
      error: err?.message || 'Failed to load content.',
    };
  }
}

/**
 * Save draft content changes
 */
export async function saveCMSDraft(
  draft: WebsiteContent
): Promise<{ success?: boolean; draft?: WebsiteContent; error?: string }> {
  try {
    const role = await getUserRole();
    if (role !== 'admin' && role !== 'super_admin') {
      return { error: 'Unauthorized. Admin permissions required.' };
    }

    const updated = await saveDraftStore(draft);
    return { success: true, draft: updated };
  } catch (err: any) {
    console.error('[SAVE CMS DRAFT ERROR]:', err);
    return { error: err?.message || 'Failed to save draft changes.' };
  }
}

/**
 * Publish changes to the live website
 */
export async function publishCMSContent(
  content?: WebsiteContent
): Promise<{ success?: boolean; published?: WebsiteContent; error?: string }> {
  try {
    const role = await getUserRole();
    if (role !== 'admin' && role !== 'super_admin') {
      return { error: 'Unauthorized. Admin permissions required.' };
    }

    const published = await publishStore(content);

    // Revalidate public routes so changes reflect immediately
    revalidatePath('/');
    revalidatePath('/services');
    revalidatePath('/portfolio');
    revalidatePath('/contact');
    revalidatePath('/admin/content');

    return { success: true, published };
  } catch (err: any) {
    console.error('[PUBLISH CMS CONTENT ERROR]:', err);
    return { error: err?.message || 'Failed to publish changes.' };
  }
}

/**
 * Reset a specific section back to studio default values
 */
export async function resetCMSSection(
  sectionKey: keyof WebsiteContent
): Promise<{ success?: boolean; draft?: WebsiteContent; error?: string }> {
  try {
    const role = await getUserRole();
    if (role !== 'admin' && role !== 'super_admin') {
      return { error: 'Unauthorized. Admin permissions required.' };
    }

    const store = readContentStore();
    const updatedDraft = {
      ...store.draft,
      [sectionKey]: DEFAULT_WEBSITE_CONTENT[sectionKey],
    };

    const saved = await saveDraftStore(updatedDraft);
    return { success: true, draft: saved };
  } catch (err: any) {
    console.error('[RESET CMS SECTION ERROR]:', err);
    return { error: err?.message || 'Failed to reset section.' };
  }
}
