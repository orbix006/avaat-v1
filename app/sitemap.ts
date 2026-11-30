import type { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

export const revalidate = 3600;

const parseLastModified = (value?: string | null): Date => {
  if (!value) return new Date();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://avaatdesigns.in').replace(/\/+$/, '');
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/portfolio`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    !/^https?:\/\//i.test(supabaseUrl) ||
    supabaseUrl.includes('your-project-id') ||
    supabaseAnonKey === 'your-anon-key'
  ) {
    return staticPages;
  }

  try {
    const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const [{ data: projects, error: projectsError }, { data: blogPosts, error: blogError }] =
      await Promise.all([
        supabase
          .from('v_published_projects' as any)
          .select('slug, updated_at'),
        supabase
          .from('v_published_blog_posts' as any)
          .select('slug, updated_at, published_at'),
      ]);

    if (projectsError) {
      console.error('Sitemap projects query error:', projectsError.message);
    }
    if (blogError) {
      console.error('Sitemap blog posts query error:', blogError.message);
    }

    const projectUrls: MetadataRoute.Sitemap = (projects ?? [])
      .filter((project: any) => typeof project?.slug === 'string' && project.slug.trim().length > 0)
      .map((project: any) => ({
        url: `${baseUrl}/portfolio/${encodeURIComponent(project.slug.trim())}`,
        lastModified: parseLastModified(project.updated_at),
        changeFrequency: 'weekly',
        priority: 0.7,
      }));

    const blogUrls: MetadataRoute.Sitemap = (blogPosts ?? [])
      .filter((post: any) => typeof post?.slug === 'string' && post.slug.trim().length > 0)
      .map((post: any) => ({
        url: `${baseUrl}/blog/${encodeURIComponent(post.slug.trim())}`,
        lastModified: parseLastModified(post.updated_at || post.published_at),
        changeFrequency: 'weekly',
        priority: 0.6,
      }));

    return [...staticPages, ...projectUrls, ...blogUrls];
  } catch (error) {
    console.error('Error compiling sitemap routes:', error);
    return staticPages;
  }
}
