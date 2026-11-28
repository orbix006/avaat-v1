import fs from 'fs';
import path from 'path';
import { ProjectRow } from '@/lib/actions/projects-types';

const STORE_DIR = path.join(process.cwd(), 'data');
const STORE_FILE = path.join(STORE_DIR, 'projects-store.json');

export const INITIAL_ARCHITECTURE_PROJECTS: ProjectRow[] = [
  {
    id: 'arch-p-1',
    title: 'The Belvedere Duplex',
    slug: 'belvedere-duplex',
    category: 'residential',
    status: 'published',
    location: 'Zurich, Switzerland',
    city: 'Zurich',
    completion_date: '2024-01-01',
    completion_year: 2024,
    short_description: 'Complete spatial reconfiguration introducing natural light through vaulted embrasures and bespoke travertine millwork.',
    full_description: 'A bespoke two-story residential transformation in the heart of Zurich. The project re-imagined the spatial flow by introducing full-height frameless openings and double-height vertical light shafts.',
    design_story: 'Emphasizing natural daylight, raw textural balance, and serene monumental minimalism.',
    design_challenges: 'Preserving historical structural masonry while opening up 12-meter continuous spans.',
    materials_finishes: 'Roman Travertine, Oiled Swiss Oak, Fluted Cast Glass, Antiqued Bronze, Hand-troweled Lime Plaster',
    final_outcome: 'A harmonious living sanctuary that seamlessly connects inner private volumes with panoramic lake vistas.',
    featured_image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    cover_image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    video_url: null,
    featured: true,
    display_order: 1,
    sort_order: 1,
    view_count: 1420,
    created_by: null,
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z',
    seo_title: 'The Belvedere Duplex — Luxury Architecture Case Study',
    seo_desc: 'Bespoke residential duplex architecture and interior styling in Zurich by AVAAT Studio.',
    project_url: null,
    github_url: null,
    technologies: null,
    client_name: 'Private Client',
    gallery_images: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    built_up_area: '5,200 sq.ft (480 m²)',
    project_type: 'Luxury Duplex Residence',
    architectural_services: 'Comprehensive Architecture, Spatial Planning, Custom Millwork',
    design_concept: 'Tonal serenity through monolithic stone geometry and concealed perimeter illumination.'
  },
  {
    id: 'arch-p-2',
    title: 'Hôtel Particulier Marais',
    slug: 'hotel-particulier-marais',
    category: 'renovation',
    status: 'published',
    location: 'Paris, France',
    city: 'Paris',
    completion_date: '2023-11-01',
    completion_year: 2023,
    short_description: 'Restoration of an 18th-century Parisian residence, synthesizing historical boiserie with restrained contemporary minimalism.',
    full_description: 'Sensitive historic preservation meets contemporary residential living in Le Marais, featuring restored French oak herringbone and bespoke honed Calacatta marble hearths.',
    design_story: 'A continuous dialogue between heritage French classical detailing and razor-sharp modern interventions.',
    design_challenges: 'Historic monument compliance and integration of invisible subterranean climate control.',
    materials_finishes: 'Honed Calacatta Vagli Marble, Historic Oak Parquet de Versailles, Belgian Linen, Patinated Brass',
    final_outcome: 'An understated private residence celebrating authentic historical texture.',
    featured_image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    cover_image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    video_url: null,
    featured: true,
    display_order: 2,
    sort_order: 2,
    view_count: 980,
    created_by: null,
    created_at: '2023-11-20T10:00:00Z',
    updated_at: '2023-11-20T10:00:00Z',
    seo_title: 'Hôtel Particulier Marais — Heritage Renovation',
    seo_desc: 'Heritage Parisian interior and architectural restoration by AVAAT.',
    project_url: null,
    github_url: null,
    technologies: null,
    client_name: 'Heritage Estate',
    gallery_images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80'
    ],
    built_up_area: '3,800 sq.ft (350 m²)',
    project_type: 'Historic Residence & Private Gallery',
    architectural_services: 'Restoration, Heritage Interior Architecture, Lighting Design',
    design_concept: 'Restrained contemporary luxury honoring authentic classical craftsmanship.'
  },
  {
    id: 'arch-p-3',
    title: 'Kyoto Pavilion & Garden',
    slug: 'kyoto-pavilion',
    category: 'architecture',
    status: 'published',
    location: 'Kyoto, Japan',
    city: 'Kyoto',
    completion_date: '2024-04-01',
    completion_year: 2024,
    short_description: 'Cantilevered architectural volumes engaging directly with moss gardens and reflective water features.',
    full_description: 'A contemporary cedar and rammed-earth pavilion designed to blur boundaries between conditioned living spaces and tranquil Japanese garden courtyards.',
    design_story: 'Rooted in the philosophy of shakkei (borrowed scenery) and seasonal shadow play.',
    design_challenges: 'Seismic engineering of timber cantilevers over natural topography.',
    materials_finishes: 'Yakisugi Charred Cedar, Rammed Earth, Tatami, Washi Paper, Basalt Stepping Stones',
    final_outcome: 'A contemplative sanctuary embodying wabi-sabi aesthetics and architectural stillness.',
    featured_image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    cover_image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
    video_url: null,
    featured: true,
    display_order: 3,
    sort_order: 3,
    view_count: 850,
    created_by: null,
    created_at: '2024-04-10T10:00:00Z',
    updated_at: '2024-04-10T10:00:00Z',
    seo_title: 'Kyoto Pavilion — Contemporary Japanese Architecture',
    seo_desc: 'Zen-inspired contemporary residence in Kyoto designed by AVAAT Studio.',
    project_url: null,
    github_url: null,
    technologies: null,
    client_name: 'Cultural Foundation',
    gallery_images: [
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80'
    ],
    built_up_area: '4,100 sq.ft (380 m²)',
    project_type: 'Pavilion & Landscape Residence',
    architectural_services: 'Architectural Design, Landscape Integration, Interior Millwork',
    design_concept: 'Dissolving interior boundaries into curated nature.'
  }
];

export function readProjectsStore(): ProjectRow[] {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_FILE)) {
      const data = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('[PROJECTS STORE READ ERROR]:', err);
  }
  writeProjectsStore(INITIAL_ARCHITECTURE_PROJECTS);
  return INITIAL_ARCHITECTURE_PROJECTS;
}

export function writeProjectsStore(projects: ProjectRow[]): void {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(projects, null, 2), 'utf8');
  } catch (err) {
    console.error('[PROJECTS STORE WRITE ERROR]:', err);
  }
}
