import { Database } from '@/types/database';

export type ProjectRow = Database['public']['Tables']['projects']['Row'] & {
  full_description?: string | null;
  built_up_area?: string | null;
  architectural_services?: string | null;
  project_type?: string | null;
  design_concept?: string | null;
  completion_year?: number | null;
  cover_image?: string | null;
  sort_order?: number | null;
  overview?: string | null;
  design_story?: string | null;
};
export type ProjectMediaRow = Database['public']['Tables']['project_media']['Row'];
export type ProjectBeforeAfterRow = Database['public']['Tables']['project_before_after']['Row'];
