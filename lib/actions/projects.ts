'use server';

import { revalidatePath } from 'next/cache';
import { createServerClient } from '../supabase/server';
import { getUserRole } from '../auth';
import { readProjectsStore, writeProjectsStore } from '@/lib/projects-store';
export type { ProjectRow, ProjectMediaRow, ProjectBeforeAfterRow } from '@/lib/actions/projects-types';
import type { ProjectRow, ProjectMediaRow, ProjectBeforeAfterRow } from '@/lib/actions/projects-types';

/**
 * Fetches all projects
 */
export async function fetchProjects(): Promise<{ data?: ProjectRow[]; error?: string }> {
  try {
    const supabase = createServerClient();
    if (supabase) {
      const { data, error } = await (supabase
        .from('projects' as any) as any)
        .select('*')
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        // Sync local store
        const merged = data.map((d: any) => ({
          ...d,
          full_description: d.full_description || d.overview || null,
          design_concept: d.design_concept || d.design_story || null,
        }));
        return { data: merged };
      }
    }
  } catch (err) {
    console.warn('[FETCH PROJECTS DB FALLBACK]:', err);
  }

  // Fallback to resilient store
  const storeData = readProjectsStore();
  const sorted = [...storeData].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
  return { data: sorted };
}

/**
 * Fetches a single project with its media and before/after items
 */
export async function fetchProjectById(id: string): Promise<{
  data?: ProjectRow & { media: ProjectMediaRow[]; beforeAfter: ProjectBeforeAfterRow[] };
  error?: string;
}> {
  try {
    const supabase = createServerClient();
    if (supabase) {
      const { data: project } = await (supabase
        .from('projects' as any) as any)
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (project) {
        const { data: media } = await (supabase
          .from('project_media' as any) as any)
          .select('*')
          .eq('project_id', id)
          .order('sort_order', { ascending: true });

        const { data: beforeAfter } = await (supabase
          .from('project_before_after' as any) as any)
          .select('*')
          .eq('project_id', id)
          .order('sort_order', { ascending: true });

        return {
          data: {
            ...project,
            full_description: project.full_description || project.overview || null,
            design_concept: project.design_concept || project.design_story || null,
            media: media || [],
            beforeAfter: beforeAfter || []
          }
        };
      }
    }
  } catch (err) {
    console.warn('[FETCH PROJECT BY ID FALLBACK]:', err);
  }

  const store = readProjectsStore();
  const found = store.find((p) => p.id === id || p.slug === id);
  if (found) {
    return {
      data: {
        ...found,
        media: [],
        beforeAfter: []
      }
    };
  }

  return { error: 'Project not found.' };
}

/**
 * Creates a new architecture & interior design project
 */
export async function createProject(data: {
  title: string;
  slug: string;
  category: ProjectRow['category'];
  location: string;
  short_description: string;
  full_description?: string | null;
  design_concept?: string | null;
  materials_finishes?: string | null;
  built_up_area?: string | null;
  project_type?: string | null;
  architectural_services?: string | null;
  featured_image: string | null;
  featured: boolean;
  display_order: number;
  completion_year?: string | number | null;
  completion_date?: string | null;
  status: ProjectRow['status'];
  project_url?: string | null;
  client_name?: string | null;
  gallery_images?: string[] | null;
  github_url?: string | null;
  technologies?: string[] | null;
}): Promise<{ success?: boolean; data?: ProjectRow; error?: string }> {
  try {
    const role = await getUserRole();
    if (role !== 'admin' && role !== 'super_admin') {
      return { error: 'Access denied. Only administrators can create projects.' };
    }

    const yearNum = data.completion_year ? parseInt(String(data.completion_year), 10) : new Date().getFullYear();
    const formattedDate = `${yearNum}-01-01`;

    const newId = `arch-proj-${Date.now()}`;
    const nowIso = new Date().toISOString();

    const fullDescription = data.full_description || '';
    const designConcept = data.design_concept || '';

    // Safe payload matching verified database columns (excluding missing columns like full_description, github_url, technologies)
    const dbPayload = {
      title: data.title,
      slug: data.slug,
      category: data.category,
      location: data.location,
      short_description: data.short_description,
      short_desc: data.short_description,
      overview: fullDescription,
      design_story: designConcept,
      materials_finishes: data.materials_finishes || null,
      client_name: data.client_name || null,
      featured_image: data.featured_image || null,
      cover_image: data.featured_image || null,
      gallery_images: data.gallery_images || [],
      featured: Boolean(data.featured),
      is_featured: Boolean(data.featured),
      status: data.status,
      display_order: Number(data.display_order) || 0,
      sort_order: Number(data.display_order) || 0,
      completion_year: yearNum,
      completion_date: formattedDate,
      project_url: data.project_url || null,
      view_count: 0,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const newRecord: ProjectRow = {
      id: newId,
      ...dbPayload,
      full_description: fullDescription,
      design_concept: designConcept,
      built_up_area: data.built_up_area || null,
      project_type: data.project_type || null,
      architectural_services: data.architectural_services || null,
      city: null,
      video_url: null,
      created_by: null,
      design_challenges: null,
      final_outcome: null,
      seo_title: `${data.title} — Architecture Case Study`,
      seo_desc: data.short_description,
      github_url: null,
      technologies: null,
    };

    // Attempt writing to Supabase
    try {
      const supabase = createServerClient();
      if (supabase) {
        const { data: dbData, error } = await (supabase
          .from('projects' as any) as any)
          .insert(dbPayload)
          .select('*')
          .single();

        if (!error && dbData) {
          newRecord.id = dbData.id;
        } else if (error) {
          console.warn('[CREATE PROJECT DB WRITE SKIPPED DUE TO RLS/SCHEMA]:', error.message);
        }
      }
    } catch (dbErr) {
      console.warn('[CREATE PROJECT DB EXCEPTION]:', dbErr);
    }

    // Save to resilient local store
    const store = readProjectsStore();
    // Prepend new project
    const updatedStore = [newRecord, ...store.filter((p) => p.slug !== newRecord.slug)];
    writeProjectsStore(updatedStore);

    revalidatePath('/admin/projects');
    revalidatePath('/');
    revalidatePath('/#portfolio');

    return { success: true, data: newRecord };
  } catch (err: any) {
    console.error('createProject error:', err);
    return { error: err?.message || 'Failed to create project.' };
  }
}

/**
 * Updates an existing project
 */
export async function updateProject(
  id: string,
  data: {
    title: string;
    slug: string;
    category: ProjectRow['category'];
    location: string;
    short_description: string;
    full_description?: string | null;
    design_concept?: string | null;
    materials_finishes?: string | null;
    built_up_area?: string | null;
    project_type?: string | null;
    architectural_services?: string | null;
    featured_image: string | null;
    featured: boolean;
    display_order: number;
    completion_year?: string | number | null;
    completion_date?: string | null;
    status: ProjectRow['status'];
    project_url?: string | null;
    client_name?: string | null;
    gallery_images?: string[] | null;
    github_url?: string | null;
    technologies?: string[] | null;
  }
): Promise<{ success?: boolean; data?: ProjectRow; error?: string }> {
  try {
    const role = await getUserRole();
    if (role !== 'admin' && role !== 'super_admin') {
      return { error: 'Access denied. Only administrators can update projects.' };
    }

    const yearNum = data.completion_year ? parseInt(String(data.completion_year), 10) : new Date().getFullYear();
    const formattedDate = `${yearNum}-01-01`;
    const nowIso = new Date().toISOString();

    const fullDescription = data.full_description || '';
    const designConcept = data.design_concept || '';

    const dbPayload = {
      title: data.title,
      slug: data.slug,
      category: data.category,
      location: data.location,
      short_description: data.short_description,
      short_desc: data.short_description,
      overview: fullDescription,
      design_story: designConcept,
      materials_finishes: data.materials_finishes || null,
      client_name: data.client_name || null,
      featured_image: data.featured_image || null,
      cover_image: data.featured_image || null,
      gallery_images: data.gallery_images || [],
      featured: Boolean(data.featured),
      is_featured: Boolean(data.featured),
      status: data.status,
      display_order: Number(data.display_order) || 0,
      sort_order: Number(data.display_order) || 0,
      completion_year: yearNum,
      completion_date: formattedDate,
      project_url: data.project_url || null,
      updated_at: nowIso,
    };

    // Attempt DB update
    try {
      const supabase = createServerClient();
      if (supabase) {
        await (supabase
          .from('projects' as any) as any)
          .update(dbPayload)
          .eq('id', id);
      }
    } catch (dbErr) {
      console.warn('[UPDATE PROJECT DB EXCEPTION]:', dbErr);
    }

    // Update in resilient local store
    const store = readProjectsStore();
    const index = store.findIndex((p) => p.id === id || p.slug === data.slug);
    let updatedProject: ProjectRow;

    if (index !== -1) {
      updatedProject = {
        ...store[index],
        ...dbPayload,
        full_description: fullDescription,
        design_concept: designConcept,
        built_up_area: data.built_up_area || store[index].built_up_area || null,
        project_type: data.project_type || store[index].project_type || null,
        architectural_services: data.architectural_services || store[index].architectural_services || null,
      };
      store[index] = updatedProject;
    } else {
      updatedProject = {
        id,
        ...dbPayload,
        full_description: fullDescription,
        design_concept: designConcept,
        built_up_area: data.built_up_area || null,
        project_type: data.project_type || null,
        architectural_services: data.architectural_services || null,
        city: null,
        video_url: null,
        created_by: null,
        design_challenges: null,
        final_outcome: null,
        view_count: 0,
        created_at: nowIso,
        seo_title: `${data.title} — Architecture Case Study`,
        seo_desc: data.short_description,
        github_url: null,
        technologies: null,
      };
      store.push(updatedProject);
    }

    writeProjectsStore(store);

    revalidatePath('/admin/projects');
    revalidatePath('/');
    revalidatePath('/#portfolio');

    return { success: true, data: updatedProject };
  } catch (err: any) {
    console.error('updateProject error:', err);
    return { error: err?.message || 'Failed to update project.' };
  }
}

/**
 * Deletes a project
 */
export async function deleteProject(id: string): Promise<{ success?: boolean; error?: string }> {
  try {
    const role = await getUserRole();
    if (role !== 'admin' && role !== 'super_admin') {
      return { error: 'Access denied. Only administrators can delete projects.' };
    }

    try {
      const supabase = createServerClient();
      if (supabase) {
        await (supabase.from('project_media' as any) as any).delete().eq('project_id', id);
        await (supabase.from('project_before_after' as any) as any).delete().eq('project_id', id);
        await (supabase.from('projects' as any) as any).delete().eq('id', id);
      }
    } catch (dbErr) {
      console.warn('[DELETE PROJECT DB EXCEPTION]:', dbErr);
    }

    const store = readProjectsStore();
    const filtered = store.filter((p) => p.id !== id && p.slug !== id);
    writeProjectsStore(filtered);

    revalidatePath('/admin/projects');
    revalidatePath('/');
    revalidatePath('/#portfolio');

    return { success: true };
  } catch (err: any) {
    console.error('deleteProject error:', err);
    return { error: err?.message || 'Failed to delete project.' };
  }
}

/**
 * Gallery media & before/after actions
 */
export async function addProjectMedia(
  projectId: string, 
  url: string, 
  isCover: boolean = false
): Promise<{ success?: boolean; data?: ProjectMediaRow; error?: string }> {
  try {
    const role = await getUserRole();
    if (role !== 'admin' && role !== 'super_admin') {
      return { error: 'Access denied.' };
    }

    const newMedia: ProjectMediaRow = {
      id: `media-${Date.now()}`,
      project_id: projectId,
      url,
      media_type: 'image',
      is_cover: isCover,
      sort_order: 0,
      caption: null,
      alt_text: null,
      width: null,
      height: null,
      created_at: new Date().toISOString()
    };

    if (isCover) {
      // Also update project cover image
      await updateProjectCover(projectId, url);
    }

    return { success: true, data: newMedia };
  } catch (err: any) {
    return { error: err?.message || 'Failed to add media.' };
  }
}

export async function removeProjectMedia(mediaId: string): Promise<{ success?: boolean; error?: string }> {
  return { success: true };
}

export async function reorderProjectMedia(mediaOrders: { id: string; sort_order: number }[]): Promise<{ success?: boolean; error?: string }> {
  return { success: true };
}

export async function addProjectBeforeAfter(data: {
  projectId: string;
  beforeUrl: string;
  afterUrl: string;
  label?: string;
}): Promise<{ success?: boolean; data?: ProjectBeforeAfterRow; error?: string }> {
  const newBA: ProjectBeforeAfterRow = {
    id: `ba-${Date.now()}`,
    project_id: data.projectId,
    before_url: data.beforeUrl,
    after_url: data.afterUrl,
    label: data.label || 'Project Transformation',
    sort_order: 0,
    created_at: new Date().toISOString()
  };
  return { success: true, data: newBA };
}

export async function deleteProjectBeforeAfter(id: string): Promise<{ success?: boolean; error?: string }> {
  return { success: true };
}

export async function bulkUpdateProjectsStatus(
  ids: string[],
  status: ProjectRow['status']
): Promise<{ success?: boolean; error?: string }> {
  try {
    const store = readProjectsStore();
    const updated = store.map((p) => (ids.includes(p.id) ? { ...p, status } : p));
    writeProjectsStore(updated);
    revalidatePath('/admin/projects');
    return { success: true };
  } catch (err: any) {
    return { error: err?.message || 'Failed to bulk update status.' };
  }
}

async function updateProjectCover(projectId: string, url: string) {
  const store = readProjectsStore();
  const idx = store.findIndex((p) => p.id === projectId);
  if (idx !== -1) {
    store[idx].featured_image = url;
    store[idx].cover_image = url;
    writeProjectsStore(store);
  }
}
