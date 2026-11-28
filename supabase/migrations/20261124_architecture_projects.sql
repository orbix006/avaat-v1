-- =====================================================================
-- Migration: Add Architecture Fields to Projects Table
-- Date: 2026-11-24
-- Purpose: Add architecture-specific fields and resolve full_description schema cache mismatch
-- =====================================================================

-- 1. Add full_description column if missing
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS full_description TEXT;

-- 2. Add architecture studio-specific project columns if missing
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS built_up_area TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS architectural_services TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS project_type TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS design_concept TEXT;

-- 3. Synchronize existing overview content into full_description
UPDATE public.projects
SET full_description = overview
WHERE full_description IS NULL AND overview IS NOT NULL;

-- 4. Synchronize full_description into overview to ensure legacy queries continue working
UPDATE public.projects
SET overview = full_description
WHERE overview IS NULL AND full_description IS NOT NULL;

-- 5. Recreate public view with new columns included
DROP VIEW IF EXISTS public.v_published_projects;

CREATE OR REPLACE VIEW public.v_published_projects AS
SELECT p.*,
       COALESCE(p.featured_image, p.cover_image) AS resolved_cover,
       COALESCE(p.full_description, p.overview) AS resolved_description,
       ARRAY(SELECT t.name FROM public.tags t JOIN public.project_tags pt ON pt.tag_id = t.id WHERE pt.project_id = p.id) as tag_names
FROM public.projects p
WHERE p.status = 'published';
