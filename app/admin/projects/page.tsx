'use client';
/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/exhaustive-deps */

import React, { useState, useEffect, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Building2,
  Plus,
  Search,
  Edit3,
  Trash2,
  X,
  UploadCloud,
  Loader2,
  Save,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  Compass,
  MapPin,
  Calendar,
  Layers,
  Star
} from 'lucide-react';
import {
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  ProjectRow
} from '@/lib/actions/projects';

// Category mapping helper
const CATEGORY_LABELS: Record<string, string> = {
  residential: 'Residential Architecture',
  architecture: 'Interior Design & Architecture',
  commercial: 'Commercial Spaces',
  hospitality: 'Hospitality & Retreats',
  renovation: 'Historic Renovation'
};

// Zod Validation Schema tailored for Architecture & Interior Design
const projectFormSchema = z.object({
  title: z.string().min(3, 'Project title must be at least 3 characters').max(120, 'Title is too long'),
  slug: z.string().min(3, 'Slug must be at least 3 characters')
    .regex(/^[a-z0-9-_]+$/, 'Slug can only contain lowercase letters, numbers, hyphens, and underscores'),
  category: z.enum(['residential', 'commercial', 'architecture', 'hospitality', 'renovation'] as const),
  location: z.string().min(2, 'Project location is required (e.g. Zurich, Switzerland)'),
  completion_date: z.string().optional().nullable().or(z.literal('')),
  built_up_area: z.string().optional().nullable(),
  client_name: z.string().optional().nullable(),
  project_type: z.string().optional().nullable(),
  architectural_services: z.string().optional().nullable(),
  short_description: z.string().min(5, 'Short description is required').max(600, 'Short description cannot exceed 600 characters'),
  full_description: z.string().optional().nullable(),
  design_concept: z.string().optional().nullable(),
  materials_finishes: z.string().optional().nullable(),
  featured_image: z.string().optional().nullable(),
  featured: z.boolean(),
  display_order: z.preprocess((val) => val === '' ? 0 : Number(val), z.number().int().nonnegative('Display order must be 0 or greater')),
  status: z.enum(['draft', 'published', 'archived'] as const),
  project_url: z.string().optional().nullable(),
  gallery_images: z.array(z.string()).optional().nullable(),
});

type ProjectFormInput = z.infer<typeof projectFormSchema>;

export default function ProjectsAdminPage() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPending, startTransition] = useTransition();

  // Search & Filter state
  const [search, setSearch] = useState<string>('');
  const [filter, setFilter] = useState<'all' | ProjectRow['category']>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published' | 'archived'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isEditOpen, setIsEditOpen] = useState<boolean>(false);
  const [activeEditProject, setActiveEditProject] = useState<ProjectRow | null>(null);

  // Tab states for edit modal
  const [activeTab, setActiveTab] = useState<'details' | 'narrative' | 'gallery'>('details');

  // Image Upload state
  const [uploadingCover, setUploadingCover] = useState<boolean>(false);
  const [uploadingGallery, setUploadingGallery] = useState<boolean>(false);

  // Notification state
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Forms
  const createForm = useForm<ProjectFormInput>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: '',
      slug: '',
      category: 'residential',
      location: '',
      completion_date: new Date().getFullYear().toString(),
      built_up_area: '',
      client_name: '',
      project_type: '',
      architectural_services: '',
      short_description: '',
      full_description: '',
      design_concept: '',
      materials_finishes: '',
      featured_image: '',
      featured: false,
      display_order: 1,
      status: 'draft',
      project_url: '',
      gallery_images: [],
    }
  });

  const editForm = useForm<ProjectFormInput>({
    resolver: zodResolver(projectFormSchema),
  });

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Fetch all projects on mount
  const loadProjects = async () => {
    setLoading(true);
    const res = await fetchProjects();
    if (res.data) {
      setProjects(res.data);
    } else if (res.error) {
      showNotification('error', res.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // Auto-generate URL slug from project title
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  // Watch create title changes to auto-generate slug
  const createTitle = createForm.watch('title');
  useEffect(() => {
    if (createTitle && !createForm.formState.dirtyFields.slug) {
      createForm.setValue('slug', generateSlug(createTitle), { shouldValidate: true });
    }
  }, [createTitle]);

  // Watch edit title changes to auto-generate slug
  const editTitle = editForm.watch('title');
  useEffect(() => {
    if (editTitle && !editForm.formState.dirtyFields.slug) {
      editForm.setValue('slug', generateSlug(editTitle), { shouldValidate: true });
    }
  }, [editTitle]);

  // Robust multipart image upload via /api/admin/upload
  const handleUploadFile = async (file: File): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        return data.url;
      }
      showNotification('error', data.error || 'Failed to upload image.');
      return null;
    } catch (err: any) {
      showNotification('error', err.message || 'Error communicating with upload endpoint.');
      return null;
    }
  };

  // Handle Cover Image Upload
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>, formType: 'create' | 'edit') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);
    const url = await handleUploadFile(file);
    if (url) {
      if (formType === 'create') {
        createForm.setValue('featured_image', url, { shouldValidate: true, shouldDirty: true });
      } else {
        editForm.setValue('featured_image', url, { shouldValidate: true, shouldDirty: true });
      }
      showNotification('success', 'Cover image uploaded successfully.');
    }
    setUploadingCover(false);
    e.target.value = '';
  };

  // Handle Gallery Images Upload
  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>, formType: 'create' | 'edit') => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingGallery(true);
    const targetForm = formType === 'create' ? createForm : editForm;
    const currentList = targetForm.getValues('gallery_images') || [];
    const newUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const url = await handleUploadFile(files[i]);
      if (url) newUrls.push(url);
    }

    if (newUrls.length > 0) {
      targetForm.setValue('gallery_images', [...currentList, ...newUrls], { shouldValidate: true, shouldDirty: true });
      showNotification('success', `Added ${newUrls.length} image(s) to project gallery.`);
    }
    setUploadingGallery(false);
    e.target.value = '';
  };

  // Remove single image from gallery
  const handleRemoveGalleryImage = (indexToRemove: number, formType: 'create' | 'edit') => {
    const targetForm = formType === 'create' ? createForm : editForm;
    const currentList = targetForm.getValues('gallery_images') || [];
    const updated = currentList.filter((_, idx) => idx !== indexToRemove);
    targetForm.setValue('gallery_images', updated, { shouldDirty: true });
  };

  // Handle create submission
  const onCreateSubmit = async (data: ProjectFormInput) => {
    startTransition(async () => {
      const payload = {
        title: data.title,
        slug: data.slug,
        category: data.category,
        location: data.location,
        completion_date: data.completion_date ?? null,
        completion_year: data.completion_date ? parseInt(data.completion_date, 10) : new Date().getFullYear(),
        built_up_area: data.built_up_area ?? null,
        client_name: data.client_name ?? null,
        project_type: data.project_type ?? null,
        architectural_services: data.architectural_services ?? null,
        short_description: data.short_description,
        full_description: data.full_description ?? null,
        design_concept: data.design_concept ?? null,
        materials_finishes: data.materials_finishes ?? null,
        featured_image: data.featured_image ?? null,
        featured: data.featured,
        display_order: data.display_order,
        status: data.status,
        project_url: data.project_url ?? null,
        gallery_images: data.gallery_images ?? [],
      };

      const res = await createProject(payload);
      if (res.success) {
        showNotification('success', 'Architectural project created successfully!');
        setIsCreateOpen(false);
        createForm.reset();
        loadProjects();
      } else if (res.error) {
        showNotification('error', res.error);
      }
    });
  };

  // Handle edit details submission
  const onEditSubmit = async (data: ProjectFormInput) => {
    if (!activeEditProject) return;
    startTransition(async () => {
      const payload = {
        title: data.title,
        slug: data.slug,
        category: data.category,
        location: data.location,
        completion_date: data.completion_date ?? null,
        completion_year: data.completion_date ? parseInt(data.completion_date, 10) : new Date().getFullYear(),
        built_up_area: data.built_up_area ?? null,
        client_name: data.client_name ?? null,
        project_type: data.project_type ?? null,
        architectural_services: data.architectural_services ?? null,
        short_description: data.short_description,
        full_description: data.full_description ?? null,
        design_concept: data.design_concept ?? null,
        materials_finishes: data.materials_finishes ?? null,
        featured_image: data.featured_image ?? null,
        featured: data.featured,
        display_order: data.display_order,
        status: data.status,
        project_url: data.project_url ?? null,
        gallery_images: data.gallery_images ?? [],
      };

      const res = await updateProject(activeEditProject.id, payload);
      if (res.success) {
        showNotification('success', 'Project details saved and updated successfully!');
        setIsEditOpen(false);
        loadProjects();
      } else if (res.error) {
        showNotification('error', res.error);
      }
    });
  };

  // Open edit modal and load active project
  const handleEditClick = (project: ProjectRow) => {
    setActiveEditProject(project);
    setActiveTab('details');

    const yearVal = project.completion_year 
      ? String(project.completion_year) 
      : (project.completion_date ? String(project.completion_date).slice(0, 4) : '');

    editForm.reset({
      title: project.title,
      slug: project.slug,
      category: project.category,
      location: project.location,
      completion_date: yearVal,
      built_up_area: project.built_up_area || '',
      client_name: project.client_name || '',
      project_type: project.project_type || '',
      architectural_services: project.architectural_services || '',
      short_description: project.short_description,
      full_description: project.full_description || (project as any).overview || '',
      design_concept: project.design_concept || (project as any).design_story || '',
      materials_finishes: project.materials_finishes || '',
      featured_image: project.featured_image || (project as any).cover_image || '',
      featured: Boolean(project.featured),
      display_order: Number(project.display_order ?? (project as any).sort_order ?? 1),
      status: project.status,
      project_url: project.project_url || '',
      gallery_images: Array.isArray(project.gallery_images) ? project.gallery_images : [],
    });

    setIsEditOpen(true);
  };

  // Quick visibility toggle on card
  const handleToggleStatus = async (project: ProjectRow) => {
    const newStatus = project.status === 'published' ? 'draft' : 'published';
    startTransition(async () => {
      const res = await updateProject(project.id, {
        title: project.title,
        slug: project.slug,
        category: project.category,
        location: project.location,
        short_description: project.short_description,
        featured_image: project.featured_image ?? null,
        featured: project.featured,
        display_order: project.display_order,
        completion_date: project.completion_date ?? null,
        status: newStatus,
        project_url: project.project_url ?? null,
        client_name: project.client_name ?? null,
        gallery_images: project.gallery_images ?? [],
        full_description: project.full_description ?? null,
        built_up_area: project.built_up_area ?? null,
        project_type: project.project_type ?? null,
        architectural_services: project.architectural_services ?? null,
        design_concept: project.design_concept ?? null,
        materials_finishes: project.materials_finishes ?? null
      });
      if (res.success) {
        showNotification('success', `Status changed to ${newStatus}.`);
        loadProjects();
      } else {
        showNotification('error', res.error || 'Failed to update status.');
      }
    });
  };

  // Handle delete project
  const handleDeleteClick = async (project: ProjectRow) => {
    if (confirm(`Permanently delete "${project.title}"? This action cannot be undone.`)) {
      startTransition(async () => {
        const res = await deleteProject(project.id);
        if (res.success) {
          showNotification('success', 'Project removed successfully.');
          loadProjects();
        } else if (res.error) {
          showNotification('error', res.error);
        }
      });
    }
  };

  // Filter projects by search, category, and status
  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.title.toLowerCase().includes(search.toLowerCase()) ||
      project.location.toLowerCase().includes(search.toLowerCase()) ||
      (project.client_name && project.client_name.toLowerCase().includes(search.toLowerCase())) ||
      (project.project_type && project.project_type.toLowerCase().includes(search.toLowerCase()));

    const matchesCategory = filter === 'all' || project.category === filter;
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-2xl transition-all duration-300 animate-in fade-in slide-in-from-top-4 ${
            notification.type === 'success'
              ? 'bg-[#161514] text-[#FAF8F5] border border-[#B65E3E]/40'
              : 'bg-red-950 text-red-100 border border-red-800'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[#B65E3E]" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400" />
          )}
          <span className="text-xs font-mono tracking-wide">{notification.message}</span>
          <button
            onClick={() => setNotification(null)}
            className="ml-2 text-white/50 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#EAE4DC] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#B65E3E] mb-1.5">
            <Compass className="w-3.5 h-3.5" />
            <span>Monograph & Portfolio Management</span>
          </div>
          <h1 className="font-cormorant text-3xl md:text-4xl font-bold tracking-tight text-[#161514]">
            Architectural Projects Directory
          </h1>
          <p className="text-xs font-mono text-[#161514]/60 mt-1 max-w-2xl">
            Create, curate, and publish residential architecture, interior interventions, and spatial monographs.
          </p>
        </div>

        <button
          onClick={() => {
            createForm.reset({
              title: '',
              slug: '',
              category: 'residential',
              location: '',
              completion_date: new Date().getFullYear().toString(),
              built_up_area: '',
              client_name: '',
              project_type: '',
              architectural_services: '',
              short_description: '',
              full_description: '',
              design_concept: '',
              materials_finishes: '',
              featured_image: '',
              featured: false,
              display_order: projects.length + 1,
              status: 'published',
              project_url: '',
              gallery_images: [],
            });
            setIsCreateOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#161514] hover:bg-[#B65E3E] text-[#FAF8F5] text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-md hover:shadow-lg shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Architecture Project</span>
        </button>
      </div>

      {/* Control Bar: Search, Category Filter, Status Filter, View Mode */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#F4EFEB] p-4 rounded-2xl border border-[#EAE4DC]">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-[#161514]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, location, client, or type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#EAE4DC] text-xs font-mono text-[#161514] rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-[#161514] placeholder:text-[#161514]/40 transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#161514]/40 hover:text-[#161514]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#161514]/50">Category:</span>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="bg-[#FAF8F5] border border-[#EAE4DC] text-xs font-mono text-[#161514] rounded-xl px-3 py-2 focus:outline-none focus:border-[#161514]"
            >
              <option value="all">All Categories ({projects.length})</option>
              <option value="residential">Residential Architecture</option>
              <option value="architecture">Interior Design & Architecture</option>
              <option value="commercial">Commercial</option>
              <option value="hospitality">Hospitality</option>
              <option value="renovation">Renovation</option>
            </select>
          </div>

          {/* Status Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#161514]/50">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-[#FAF8F5] border border-[#EAE4DC] text-xs font-mono text-[#161514] rounded-xl px-3 py-2 focus:outline-none focus:border-[#161514]"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center border border-[#EAE4DC] rounded-xl overflow-hidden bg-[#FAF8F5] p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-[#161514] text-[#FAF8F5]' : 'text-[#161514]/60 hover:text-[#161514]'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'table' ? 'bg-[#161514] text-[#FAF8F5]' : 'text-[#161514]/60 hover:text-[#161514]'
              }`}
              title="Table Directory View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area: Loading / Empty / Cards / Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#B65E3E] mb-3" />
          <p className="text-xs font-mono uppercase tracking-widest text-[#161514]/60">Loading Monograph Registry...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-[#F4EFEB] rounded-2xl border border-dashed border-[#EAE4DC] p-16 text-center">
          <div className="w-12 h-12 rounded-full bg-[#FAF8F5] border border-[#EAE4DC] flex items-center justify-center mx-auto mb-4 text-[#B65E3E]">
            <Building2 className="w-6 h-6" />
          </div>
          <h3 className="font-cormorant text-2xl font-bold text-[#161514] mb-2">
            No Architectural Projects Found
          </h3>
          <p className="text-xs font-mono text-[#161514]/60 max-w-md mx-auto mb-6">
            {search || filter !== 'all' || statusFilter !== 'all'
              ? 'No projects match your current filter parameters. Try clearing search or selecting a different category.'
              : 'Your studio monograph has no projects yet. Begin by adding your first architectural project.'}
          </p>
          {(search || filter !== 'all' || statusFilter !== 'all') ? (
            <button
              onClick={() => {
                setSearch('');
                setFilter('all');
                setStatusFilter('all');
              }}
              className="px-4 py-2 bg-[#FAF8F5] hover:bg-[#161514] hover:text-[#FAF8F5] text-xs font-mono uppercase tracking-wider text-[#161514] border border-[#EAE4DC] rounded-full transition-all"
            >
              Reset Filters
            </button>
          ) : (
            <button
              onClick={() => setIsCreateOpen(true)}
              className="px-5 py-2.5 bg-[#161514] hover:bg-[#B65E3E] text-xs font-mono uppercase tracking-wider text-[#FAF8F5] rounded-full transition-all"
            >
              Add First Project
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => {
            const cover = project.featured_image || (project as any).cover_image || '/images/placeholder.jpg';
            const year = project.completion_year || (project.completion_date ? String(project.completion_date).slice(0, 4) : '—');
            const categoryLabel = CATEGORY_LABELS[project.category] || project.category;

            return (
              <div
                key={project.id}
                className="group bg-[#F4EFEB] rounded-2xl border border-[#EAE4DC] hover:border-[#161514]/40 overflow-hidden transition-all duration-300 flex flex-col justify-between shadow-sm hover:shadow-md"
              >
                <div>
                  {/* Image Cover Container */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE4DC]">
                    <img
                      src={cover}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';
                      }}
                    />

                    {/* Gradient Overlay for badges */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

                    {/* Status & Featured Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="text-[9px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#161514]/85 text-[#FAF8F5] backdrop-blur-sm border border-white/10">
                        {categoryLabel}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {project.featured && (
                          <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#C4A066] text-[#161514] font-bold shadow-sm">
                            <Star className="w-2.5 h-2.5 fill-current" />
                            <span>Featured</span>
                          </span>
                        )}
                        <span
                          className={`text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full font-bold shadow-sm ${
                            project.status === 'published'
                              ? 'bg-emerald-600 text-white'
                              : project.status === 'draft'
                              ? 'bg-amber-600 text-white'
                              : 'bg-zinc-600 text-white'
                          }`}
                        >
                          {project.status}
                        </span>
                      </div>
                    </div>

                    {/* Quick Location & Year overlay */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[#FAF8F5] text-xs font-mono drop-shadow">
                      <div className="flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#C4A066] shrink-0" />
                        <span className="truncate">{project.location}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-[#C4A066]" />
                        <span>{year}</span>
                      </div>
                    </div>
                  </div>

                  {/* Body Details */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-cormorant text-2xl font-bold text-[#161514] leading-snug group-hover:text-[#B65E3E] transition-colors">
                        {project.title}
                      </h3>
                      <span className="text-[10px] font-mono text-[#161514]/40 shrink-0 mt-1">
                        #{project.display_order ?? 1}
                      </span>
                    </div>

                    {project.built_up_area && (
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#161514]/70">
                        <Layers className="w-3 h-3 text-[#B65E3E]" />
                        <span>Area: {project.built_up_area}</span>
                      </div>
                    )}

                    <p className="text-xs text-[#161514]/70 line-clamp-2 leading-relaxed">
                      {project.short_description}
                    </p>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-5 py-3.5 border-t border-[#EAE4DC] bg-[#FAF8F5] flex items-center justify-between gap-2">
                  {/* Status Toggle Quick Button */}
                  <button
                    onClick={() => handleToggleStatus(project)}
                    className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#161514]/70 hover:text-[#161514] transition-colors"
                    title={`Click to switch between Draft and Published`}
                  >
                    {project.status === 'published' ? (
                      <>
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Unpublish</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-amber-600" />
                        <span>Publish</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleEditClick(project)}
                      className="p-2 text-[#161514]/70 hover:text-[#161514] hover:bg-[#EAE4DC] rounded-lg transition-colors"
                      title="Edit Project"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(project)}
                      className="p-2 text-[#161514]/50 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Clean Architecture Table View */
        <div className="bg-[#F4EFEB] rounded-2xl border border-[#EAE4DC] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EAE4DC] bg-[#FAF8F5] text-[10px] font-mono uppercase tracking-widest text-[#161514]/60">
                  <th className="py-3.5 px-4">Project</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Year</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-center">Featured</th>
                  <th className="py-3.5 px-4 text-center">Order</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4DC] text-xs font-mono">
                {filteredProjects.map((project) => {
                  const cover = project.featured_image || (project as any).cover_image || '/images/placeholder.jpg';
                  const year = project.completion_year || (project.completion_date ? String(project.completion_date).slice(0, 4) : '—');
                  const categoryLabel = CATEGORY_LABELS[project.category] || project.category;

                  return (
                    <tr key={project.id} className="hover:bg-[#FAF8F5]/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={cover}
                            alt={project.title}
                            className="w-12 h-10 object-cover rounded-lg border border-[#EAE4DC] shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80';
                            }}
                          />
                          <div>
                            <span className="font-cormorant text-lg font-bold text-[#161514] block leading-tight">
                              {project.title}
                            </span>
                            <span className="text-[10px] text-[#161514]/50 font-mono">
                              /{project.slug}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#161514]/80">
                        {categoryLabel}
                      </td>
                      <td className="py-3 px-4 text-[#161514]/80">
                        {project.location}
                      </td>
                      <td className="py-3 px-4 text-[#161514]/80">
                        {year}
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleToggleStatus(project)}
                          className={`text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold cursor-pointer transition-transform hover:scale-105 ${
                            project.status === 'published'
                              ? 'bg-emerald-600 text-white'
                              : project.status === 'draft'
                              ? 'bg-amber-600 text-white'
                              : 'bg-zinc-600 text-white'
                          }`}
                        >
                          {project.status}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {project.featured ? (
                          <Star className="w-4 h-4 fill-[#C4A066] text-[#C4A066] inline-block" />
                        ) : (
                          <span className="text-[#161514]/30">—</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center text-[#161514]/60">
                        {project.display_order ?? 1}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleEditClick(project)}
                            className="p-1.5 text-[#161514]/70 hover:text-[#161514] hover:bg-[#EAE4DC] rounded-lg transition-colors"
                            title="Edit Project"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteClick(project)}
                            className="p-1.5 text-[#161514]/50 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* CREATE PROJECT MODAL                                           */}
      {/* ============================================================== */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#EAE4DC] rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Sticky Header */}
            <div className="px-8 py-5 border-b border-[#EAE4DC] bg-[#FAF8F5] flex items-center justify-between shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">New Monograph</span>
                <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                  Create Architectural Project
                </h2>
              </div>
              <button
                onClick={() => setIsCreateOpen(false)}
                className="p-2 text-[#161514]/60 hover:text-[#161514] hover:bg-[#EAE4DC] rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form
              id="create-project-form"
              onSubmit={createForm.handleSubmit(onCreateSubmit)}
              className="flex-1 overflow-y-auto p-8 space-y-8"
            >
              {/* Basic Project Info Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-widest text-[#161514] border-b border-[#EAE4DC] pb-2 font-bold">
                  1. Project Specifications
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Title */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Project Title *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. The Belvedere Duplex"
                      {...createForm.register('title')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                    {createForm.formState.errors.title && (
                      <p className="text-xs text-red-600 font-mono">{createForm.formState.errors.title.message}</p>
                    )}
                  </div>

                  {/* Slug */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      URL Slug * (Auto-generated)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. belvedere-duplex"
                      {...createForm.register('slug')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                    {createForm.formState.errors.slug && (
                      <p className="text-xs text-red-600 font-mono">{createForm.formState.errors.slug.message}</p>
                    )}
                  </div>

                  {/* Category */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Architectural Category *
                    </label>
                    <select
                      {...createForm.register('category')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    >
                      <option value="residential">Residential Architecture</option>
                      <option value="architecture">Interior Design & Architecture</option>
                      <option value="commercial">Commercial Space</option>
                      <option value="hospitality">Hospitality & Retreat</option>
                      <option value="renovation">Historic Renovation</option>
                    </select>
                  </div>

                  {/* Location */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Location *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Zurich, Switzerland"
                      {...createForm.register('location')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                    {createForm.formState.errors.location && (
                      <p className="text-xs text-red-600 font-mono">{createForm.formState.errors.location.message}</p>
                    )}
                  </div>

                  {/* Completion Year */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Completion Year
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2024"
                      {...createForm.register('completion_date')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  {/* Built-up Area */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Built-up Area (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 5,200 sq.ft (480 m²)"
                      {...createForm.register('built_up_area')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  {/* Client Name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Client Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Private Residence / Heritage Trust"
                      {...createForm.register('client_name')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  {/* Project Type */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Project Type
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Luxury Duplex Residence"
                      {...createForm.register('project_type')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>

                {/* Architectural Services */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                    Architectural Services Provided
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Comprehensive Architecture, Spatial Planning, Custom Millwork"
                    {...createForm.register('architectural_services')}
                    className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                  />
                </div>
              </div>

              {/* Imagery Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-widest text-[#161514] border-b border-[#EAE4DC] pb-2 font-bold">
                  2. Visual Imagery
                </h3>

                {/* Cover Image Upload / URL */}
                <div className="space-y-2">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                    Featured Cover Photograph
                  </label>
                  <div className="flex flex-col md:flex-row gap-4 items-start">
                    {createForm.watch('featured_image') ? (
                      <div className="relative w-40 aspect-[4/3] rounded-xl overflow-hidden border border-[#EAE4DC] shrink-0 bg-white">
                        <img
                          src={createForm.watch('featured_image') || ''}
                          alt="Cover preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => createForm.setValue('featured_image', '')}
                          className="absolute top-1.5 right-1.5 bg-black/70 hover:bg-black text-white p-1 rounded-full text-xs"
                          title="Remove cover"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <label className="w-40 aspect-[4/3] rounded-xl border-2 border-dashed border-[#EAE4DC] hover:border-[#161514] flex flex-col items-center justify-center p-3 text-center cursor-pointer bg-white transition-colors shrink-0">
                        {uploadingCover ? (
                          <Loader2 className="w-5 h-5 animate-spin text-[#B65E3E]" />
                        ) : (
                          <>
                            <UploadCloud className="w-5 h-5 text-[#B65E3E] mb-1" />
                            <span className="text-[10px] font-mono text-[#161514]">Upload Cover</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleCoverUpload(e, 'create')}
                          className="hidden"
                          disabled={uploadingCover}
                        />
                      </label>
                    )}

                    <div className="flex-1 space-y-1.5 w-full">
                      <span className="text-[11px] font-mono text-[#161514]/60">Or enter an image URL directly:</span>
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/photo-..."
                        {...createForm.register('featured_image')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2 text-xs font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>
                  </div>
                </div>

                {/* Gallery Images Multi-Upload */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Project Gallery Photographs
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#B65E3E] hover:underline cursor-pointer">
                      {uploadingGallery ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                      <span>Add Photos</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={(e) => handleGalleryUpload(e, 'create')}
                        className="hidden"
                        disabled={uploadingGallery}
                      />
                    </label>
                  </div>

                  {/* Gallery Thumbnails List */}
                  {createForm.watch('gallery_images') && (createForm.watch('gallery_images')?.length || 0) > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-2">
                      {createForm.watch('gallery_images')?.map((url, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-[#EAE4DC] group bg-white">
                          <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(idx, 'create')}
                            className="absolute top-1 right-1 bg-black/70 hover:bg-black text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            title="Remove photo"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs font-mono text-[#161514]/50 italic">No gallery images added yet.</p>
                  )}
                </div>
              </div>

              {/* Narrative & Architectural Descriptions */}
              <div className="space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-widest text-[#161514] border-b border-[#EAE4DC] pb-2 font-bold">
                  3. Architectural Narrative & Finishes
                </h3>

                {/* Short Description */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                    Short Editorial Summary *
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Brief architectural monograph summary..."
                    {...createForm.register('short_description')}
                    className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                  />
                  {createForm.formState.errors.short_description && (
                    <p className="text-xs text-red-600 font-mono">{createForm.formState.errors.short_description.message}</p>
                  )}
                </div>

                {/* Full Description */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                    Full Project Monograph & Architectural Overview
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Comprehensive description of the architectural concept, spatial layout, and technical execution..."
                    {...createForm.register('full_description')}
                    className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                  />
                </div>

                {/* Design Concept */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                    Design Concept & Philosophy
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Rooted in the philosophy of raw textural balance, natural light modulation, and serene monumental minimalism..."
                    {...createForm.register('design_concept')}
                    className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                  />
                </div>

                {/* Materials & Finishes */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                    Key Materials & Finishes
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Roman Travertine, Oiled Swiss Oak, Belgian Linen, Patinated Brass"
                    {...createForm.register('materials_finishes')}
                    className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                  />
                </div>
              </div>

              {/* Publication Settings */}
              <div className="space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-widest text-[#161514] border-b border-[#EAE4DC] pb-2 font-bold">
                  4. Visibility & Display Order
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                  {/* Status */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Visibility Status
                    </label>
                    <select
                      {...createForm.register('status')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    >
                      <option value="published">Published (Visible on Portfolio)</option>
                      <option value="draft">Draft (Work in Progress)</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  {/* Display Order */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Display Sort Order
                    </label>
                    <input
                      type="number"
                      {...createForm.register('display_order')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  {/* Featured Toggle */}
                  <div className="flex items-center gap-3 pt-5">
                    <input
                      type="checkbox"
                      id="create-featured"
                      {...createForm.register('featured')}
                      className="w-4 h-4 rounded text-[#161514] focus:ring-[#161514] border-[#EAE4DC]"
                    />
                    <label htmlFor="create-featured" className="text-xs font-mono uppercase tracking-wider text-[#161514] cursor-pointer">
                      Featured on Homepage
                    </label>
                  </div>
                </div>
              </div>
            </form>

            {/* Sticky Modal Footer */}
            <div className="px-8 py-4 border-t border-[#EAE4DC] bg-[#FAF8F5] flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                className="px-5 py-2.5 rounded-full border border-[#EAE4DC] hover:border-[#161514] text-xs font-mono uppercase tracking-wider text-[#161514] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="create-project-form"
                disabled={isPending}
                className="px-6 py-2.5 rounded-full bg-[#161514] hover:bg-[#B65E3E] text-[#FAF8F5] text-xs font-mono uppercase tracking-wider transition-colors shadow-md flex items-center gap-2 disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Monograph...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Publish Project</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* EDIT PROJECT MODAL                                             */}
      {/* ============================================================== */}
      {isEditOpen && activeEditProject && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#EAE4DC] rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Sticky Header with Tabs */}
            <div className="px-8 py-5 border-b border-[#EAE4DC] bg-[#FAF8F5] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Edit Project Monograph</span>
                <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                  {activeEditProject.title}
                </h2>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-1 bg-[#F4EFEB] p-1 rounded-full border border-[#EAE4DC]">
                <button
                  type="button"
                  onClick={() => setActiveTab('details')}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider transition-colors ${
                    activeTab === 'details' ? 'bg-[#161514] text-[#FAF8F5]' : 'text-[#161514]/60 hover:text-[#161514]'
                  }`}
                >
                  Specifications
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('gallery')}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider transition-colors ${
                    activeTab === 'gallery' ? 'bg-[#161514] text-[#FAF8F5]' : 'text-[#161514]/60 hover:text-[#161514]'
                  }`}
                >
                  Visuals
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('narrative')}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider transition-colors ${
                    activeTab === 'narrative' ? 'bg-[#161514] text-[#FAF8F5]' : 'text-[#161514]/60 hover:text-[#161514]'
                  }`}
                >
                  Narrative
                </button>
                <button
                  onClick={() => setIsEditOpen(false)}
                  className="p-1.5 text-[#161514]/60 hover:text-[#161514] rounded-full ml-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Form Body */}
            <form
              id="edit-project-form"
              onSubmit={editForm.handleSubmit(onEditSubmit)}
              className="flex-1 overflow-y-auto p-8 space-y-6"
            >
              {/* TAB 1: Specifications */}
              {activeTab === 'details' && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Title */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Project Title *
                      </label>
                      <input
                        type="text"
                        {...editForm.register('title')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                      {editForm.formState.errors.title && (
                        <p className="text-xs text-red-600 font-mono">{editForm.formState.errors.title.message}</p>
                      )}
                    </div>

                    {/* Slug */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        URL Slug *
                      </label>
                      <input
                        type="text"
                        {...editForm.register('slug')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                      {editForm.formState.errors.slug && (
                        <p className="text-xs text-red-600 font-mono">{editForm.formState.errors.slug.message}</p>
                      )}
                    </div>

                    {/* Category */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Architectural Category *
                      </label>
                      <select
                        {...editForm.register('category')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      >
                        <option value="residential">Residential Architecture</option>
                        <option value="architecture">Interior Design & Architecture</option>
                        <option value="commercial">Commercial Space</option>
                        <option value="hospitality">Hospitality & Retreat</option>
                        <option value="renovation">Historic Renovation</option>
                      </select>
                    </div>

                    {/* Location */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Location *
                      </label>
                      <input
                        type="text"
                        {...editForm.register('location')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    {/* Completion Year */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Completion Year
                      </label>
                      <input
                        type="text"
                        placeholder="2024"
                        {...editForm.register('completion_date')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    {/* Built-up Area */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Built-up Area
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 5,200 sq.ft (480 m²)"
                        {...editForm.register('built_up_area')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    {/* Client Name */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Client Name
                      </label>
                      <input
                        type="text"
                        placeholder="Private Residence"
                        {...editForm.register('client_name')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    {/* Project Type */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Project Type
                      </label>
                      <input
                        type="text"
                        placeholder="Luxury Duplex Residence"
                        {...editForm.register('project_type')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>
                  </div>

                  {/* Architectural Services */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Architectural Services Provided
                    </label>
                    <input
                      type="text"
                      placeholder="Comprehensive Architecture, Spatial Planning, Custom Millwork"
                      {...editForm.register('architectural_services')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  {/* Publication Settings */}
                  <div className="pt-4 border-t border-[#EAE4DC] grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Visibility Status
                      </label>
                      <select
                        {...editForm.register('status')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      >
                        <option value="published">Published (Visible on Portfolio)</option>
                        <option value="draft">Draft (Work in Progress)</option>
                        <option value="archived">Archived</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Display Sort Order
                      </label>
                      <input
                        type="number"
                        {...editForm.register('display_order')}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-5">
                      <input
                        type="checkbox"
                        id="edit-featured"
                        {...editForm.register('featured')}
                        className="w-4 h-4 rounded text-[#161514] focus:ring-[#161514] border-[#EAE4DC]"
                      />
                      <label htmlFor="edit-featured" className="text-xs font-mono uppercase tracking-wider text-[#161514] cursor-pointer">
                        Featured on Homepage
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Visuals */}
              {activeTab === 'gallery' && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  {/* Cover Image */}
                  <div className="space-y-3">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Featured Cover Photograph
                    </label>
                    <div className="flex flex-col md:flex-row gap-5 items-start">
                      {editForm.watch('featured_image') ? (
                        <div className="relative w-48 aspect-[16/10] rounded-xl overflow-hidden border border-[#EAE4DC] shrink-0 bg-white shadow-sm">
                          <img
                            src={editForm.watch('featured_image') || ''}
                            alt="Cover preview"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => editForm.setValue('featured_image', '')}
                            className="absolute top-1.5 right-1.5 bg-black/70 hover:bg-black text-white p-1 rounded-full text-xs"
                            title="Remove cover"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <label className="w-48 aspect-[16/10] rounded-xl border-2 border-dashed border-[#EAE4DC] hover:border-[#161514] flex flex-col items-center justify-center p-3 text-center cursor-pointer bg-white transition-colors shrink-0">
                          {uploadingCover ? (
                            <Loader2 className="w-5 h-5 animate-spin text-[#B65E3E]" />
                          ) : (
                            <>
                              <UploadCloud className="w-6 h-6 text-[#B65E3E] mb-1.5" />
                              <span className="text-[11px] font-mono text-[#161514]">Upload New Cover</span>
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleCoverUpload(e, 'edit')}
                            className="hidden"
                            disabled={uploadingCover}
                          />
                        </label>
                      )}

                      <div className="flex-1 space-y-2 w-full">
                        <span className="text-xs font-mono text-[#161514]/70">Cover Image URL:</span>
                        <input
                          type="url"
                          placeholder="https://..."
                          {...editForm.register('featured_image')}
                          className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-xs font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                        />
                        <p className="text-[11px] font-mono text-[#161514]/50">
                          Upload high-resolution architectural photography (recommended: 1920×1200 or larger).
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Gallery Multi-upload */}
                  <div className="space-y-3 pt-4 border-t border-[#EAE4DC]">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                          Project Gallery Photographs
                        </h4>
                        <p className="text-[11px] font-mono text-[#161514]/50">
                          Add supporting interior compositions, elevation drawings, and material close-ups.
                        </p>
                      </div>

                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#161514] hover:bg-[#B65E3E] text-[#FAF8F5] text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer shadow-sm">
                        {uploadingGallery ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                        <span>Upload Photos</span>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => handleGalleryUpload(e, 'edit')}
                          className="hidden"
                          disabled={uploadingGallery}
                        />
                      </label>
                    </div>

                    {editForm.watch('gallery_images') && (editForm.watch('gallery_images')?.length || 0) > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 pt-2">
                        {editForm.watch('gallery_images')?.map((url, idx) => (
                          <div key={idx} className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#EAE4DC] group bg-white shadow-sm">
                            <img src={url} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveGalleryImage(idx, 'edit')}
                                className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full shadow-lg transition-transform hover:scale-110"
                                title="Remove photo"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 border border-dashed border-[#EAE4DC] rounded-xl text-center bg-white">
                        <ImageIcon className="w-6 h-6 text-[#161514]/40 mx-auto mb-2" />
                        <p className="text-xs font-mono text-[#161514]/60">No gallery photos added yet.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: Narrative */}
              {activeTab === 'narrative' && (
                <div className="space-y-6 animate-in fade-in duration-150">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Short Editorial Summary *
                    </label>
                    <textarea
                      rows={3}
                      {...editForm.register('short_description')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Full Project Monograph & Architectural Overview
                    </label>
                    <textarea
                      rows={5}
                      {...editForm.register('full_description')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Design Concept & Philosophy
                    </label>
                    <textarea
                      rows={3}
                      {...editForm.register('design_concept')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Materials & Finishes
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Roman Travertine, Oiled Swiss Oak, Belgian Linen, Patinated Brass"
                      {...editForm.register('materials_finishes')}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>
              )}
            </form>

            {/* Sticky Modal Footer */}
            <div className="px-8 py-4 border-t border-[#EAE4DC] bg-[#FAF8F5] flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsEditOpen(false)}
                className="px-5 py-2.5 rounded-full border border-[#EAE4DC] hover:border-[#161514] text-xs font-mono uppercase tracking-wider text-[#161514] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="edit-project-form"
                disabled={isPending}
                className="px-6 py-2.5 rounded-full bg-[#161514] hover:bg-[#B65E3E] text-[#FAF8F5] text-xs font-mono uppercase tracking-wider transition-colors shadow-md flex items-center gap-2 disabled:opacity-50"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Project</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
