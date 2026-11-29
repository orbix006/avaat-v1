'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useState, useEffect, useTransition } from 'react';
import {
  FileEdit,
  Save,
  Globe,
  UploadCloud,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  RotateCcw,
  Eye,
  Info,
  ExternalLink,
  Smartphone,
  Monitor
} from 'lucide-react';
import {
  WebsiteContent,
  DEFAULT_WEBSITE_CONTENT
} from '@/lib/content-types';
import {
  fetchCMSContent,
  saveCMSDraft,
  publishCMSContent,
  resetCMSSection
} from '@/lib/actions/content';
import {
  DEFAULT_LEGAL_PAGES,
  LegalPageData,
  LegalPageSlug,
  parseLegalContent
} from '@/lib/legal-types';
import {
  fetchLegalPagesAdmin,
  saveLegalPage,
  resetLegalPage
} from '@/lib/actions/legal';

type SectionTab =
  | 'hero'
  | 'about'
  | 'services'
  | 'portfolio'
  | 'process'
  | 'contact'
  | 'nav'
  | 'footer'
  | 'seo'
  | 'legal';

const SECTION_TABS: { id: SectionTab; label: string; icon: string }[] = [
  { id: 'hero', label: 'Homepage Hero', icon: '🏛️' },
  { id: 'about', label: 'About Studio', icon: '📖' },
  { id: 'services', label: 'Services Scope', icon: '📐' },
  { id: 'portfolio', label: 'Portfolio Header', icon: '🖼️' },
  { id: 'process', label: 'Design Process', icon: '⏳' },
  { id: 'contact', label: 'Contact & Brief', icon: '✉️' },
  { id: 'nav', label: 'Header & Navigation', icon: '🧭' },
  { id: 'footer', label: 'Footer & Socials', icon: '📜' },
  { id: 'seo', label: 'SEO & Meta Tags', icon: '🔍' },
  { id: 'legal', label: 'Legal Pages', icon: '⚖️' },
];

export default function WebsiteContentCMSPage() {
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);
  const [publishedContent, setPublishedContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);
  const [legalPages, setLegalPages] = useState<Record<LegalPageSlug, LegalPageData>>(DEFAULT_LEGAL_PAGES);
  const [activeLegalSlug, setActiveLegalSlug] = useState<LegalPageSlug>('terms-and-conditions');
  const [activeTab, setActiveTab] = useState<SectionTab>('hero');
  const [loading, setLoading] = useState<boolean>(true);
  const [isPending, startTransition] = useTransition();

  // Notification state
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Preview modal state
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Image upload loading
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);

  // Check if draft has unsaved or unpublished changes compared to published
  const isDraftModified = JSON.stringify(content) !== JSON.stringify(publishedContent);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // Load CMS content on mount
  const loadContent = async () => {
    setLoading(true);
    const [res, legalRes] = await Promise.all([
      fetchCMSContent(),
      fetchLegalPagesAdmin(),
    ]);
    if (res.error) {
      showNotification('error', res.error);
    } else {
      setContent(res.draft);
      setPublishedContent(res.published);
    }
    if (legalRes.pages) {
      setLegalPages(legalRes.pages);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab') as SectionTab | null;
      if (tabParam && SECTION_TABS.some((t) => t.id === tabParam)) {
        setActiveTab(tabParam);
      }
    }
    loadContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update a field in the active draft section
  const handleFieldChange = (section: keyof WebsiteContent, field: string, value: any) => {
    setContent((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] as any),
        [field]: value,
      },
    }));
  };

  // Update a process step field
  const handleProcessStepChange = (index: number, field: 'number' | 'title' | 'description', value: string) => {
    const newSteps = [...content.process.steps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    handleFieldChange('process', 'steps', newSteps);
  };

  // Update a nav link label
  const handleNavLinkChange = (index: number, label: string) => {
    const newLinks = [...content.nav.links];
    newLinks[index] = { ...newLinks[index], label };
    handleFieldChange('nav', 'links', newLinks);
  };

  // Handle generic image file upload to /api/admin/upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, section: keyof WebsiteContent, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        handleFieldChange(section, field, data.url);
        showNotification('success', 'Image uploaded successfully.');
      } else {
        showNotification('error', data.error || 'Failed to upload image.');
      }
    } catch (err: any) {
      showNotification('error', err.message || 'Error uploading file.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  // Save current draft
  const handleSaveDraft = () => {
    startTransition(async () => {
      const res = await saveCMSDraft(content);
      if (res.success && res.draft) {
        setContent(res.draft);
        showNotification('success', 'Draft changes saved securely.');
      } else {
        showNotification('error', res.error || 'Failed to save draft.');
      }
    });
  };

  // Publish changes to live site
  const handlePublishLive = () => {
    if (confirm('Are you sure you want to publish these changes to the live website? The public website will immediately reflect this new content.')) {
      startTransition(async () => {
        const res = await publishCMSContent(content);
        if (res.success && res.published) {
          setContent(res.published);
          setPublishedContent(res.published);
          showNotification('success', '🎉 Website content published live successfully!');
        } else {
          showNotification('error', res.error || 'Failed to publish changes.');
        }
      });
    }
  };

  // Reset active section to defaults
  const handleResetSection = () => {
    if (activeTab === 'legal') {
      const currentLegal = legalPages[activeLegalSlug];
      if (confirm(`Reset "${currentLegal.title}" back to studio default legal text?`)) {
        startTransition(async () => {
          const res = await resetLegalPage(activeLegalSlug);
          if (res.success && res.page) {
            setLegalPages((prev) => ({ ...prev, [activeLegalSlug]: res.page! }));
            showNotification('success', `${res.page.title} reset to studio default.`);
          } else {
            showNotification('error', res.error || 'Failed to reset legal page.');
          }
        });
      }
      return;
    }

    if (confirm(`Reset the "${SECTION_TABS.find((t) => t.id === activeTab)?.label}" section back to studio default text?`)) {
      startTransition(async () => {
        const res = await resetCMSSection(activeTab);
        if (res.success && res.draft) {
          setContent(res.draft);
          showNotification('success', `Reset ${activeTab} section to default values.`);
        } else {
          showNotification('error', res.error || 'Failed to reset section.');
        }
      });
    }
  };

  const handleSaveLegalPage = () => {
    const activeLegal = legalPages[activeLegalSlug];
    startTransition(async () => {
      const res = await saveLegalPage(activeLegalSlug, {
        title: activeLegal.title,
        subtitle: activeLegal.subtitle,
        content: activeLegal.content,
      });
      if (res.success && res.page) {
        setLegalPages((prev) => ({ ...prev, [activeLegalSlug]: res.page! }));
        showNotification('success', `${res.page.title} saved and published to Supabase!`);
      } else {
        showNotification('error', res.error || 'Failed to save legal page.');
      }
    });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-24">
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

      {/* Top Banner & Action Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#EAE4DC] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#B65E3E] mb-1.5">
            <FileEdit className="w-3.5 h-3.5" />
            <span>Atelier Content Management System</span>
          </div>
          <h1 className="font-cormorant text-3xl md:text-4xl font-bold tracking-tight text-[#161514]">
            Website Content & Editorial Control
          </h1>
          <p className="text-xs font-mono text-[#161514]/60 mt-1 max-w-2xl">
            Live editorial control for all public AVAAT website sections, headlines, monographs, and architectural copy without editing code.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Status Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#EAE4DC] bg-[#FAF8F5] text-xs font-mono">
            <span
              className={`w-2 h-2 rounded-full ${
                isDraftModified ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'
              }`}
            />
            <span className="text-[#161514]/70">
              {isDraftModified ? 'Draft Pending' : 'Live & In Sync'}
            </span>
          </div>

          {/* Reset Active Section */}
          <button
            onClick={handleResetSection}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full border border-[#EAE4DC] hover:border-[#161514] text-xs font-mono uppercase tracking-wider text-[#161514]/70 hover:text-[#161514] transition-all bg-[#FAF8F5] cursor-pointer"
            title="Reset active section to default text"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Section</span>
          </button>

          {/* Preview Section Modal Button */}
          <button
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#EAE4DC] hover:border-[#161514] text-xs font-mono uppercase tracking-wider text-[#161514] transition-all bg-[#FAF8F5] shadow-sm hover:shadow cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#B65E3E]" />
            <span>Preview</span>
          </button>

          {/* Save Draft Button */}
          <button
            onClick={handleSaveDraft}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#161514] text-xs font-mono uppercase tracking-wider text-[#161514] hover:bg-[#161514] hover:text-[#FAF8F5] transition-all shadow-sm cursor-pointer disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Draft</span>
          </button>

          {/* Publish Live Button */}
          <button
            onClick={handlePublishLive}
            disabled={isPending}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#161514] hover:bg-[#B65E3E] text-[#FAF8F5] text-xs font-mono uppercase tracking-wider transition-all shadow-md hover:shadow-lg cursor-pointer disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
            <span>Publish Live</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#B65E3E] mb-3" />
          <p className="text-xs font-mono uppercase tracking-widest text-[#161514]/60">Loading Studio Content Registry...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Navigation Tabs (Sidebar style on desktop) */}
          <div className="lg:col-span-3 bg-[#F4EFEB] rounded-2xl border border-[#EAE4DC] p-3 space-y-1 sticky top-24">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#161514]/40 px-3 py-1.5 block">
              Website Sections
            </span>
            {SECTION_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider transition-all text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#161514] text-[#FAF8F5] font-semibold shadow-sm'
                      : 'text-[#161514]/70 hover:text-[#161514] hover:bg-[#EAE4DC]/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </div>
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#B65E3E]" />}
                </button>
              );
            })}

            <div className="pt-4 mt-4 border-t border-[#EAE4DC] px-3">
              <a
                href="/#portfolio"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[11px] font-mono text-[#B65E3E] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Live Website</span>
              </a>
            </div>
          </div>

          {/* Active Tab Content Form Container */}
          <div className="lg:col-span-9 bg-[#F4EFEB] rounded-3xl border border-[#EAE4DC] p-6 md:p-8 space-y-8 shadow-sm">
            {/* 1. HERO SECTION */}
            {activeTab === 'hero' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-[#EAE4DC] pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Section 01</span>
                  <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                    Homepage Hero & Architectural Welcome
                  </h2>
                  <p className="text-xs font-mono text-[#161514]/60 mt-1">
                    Configure the primary headline, descriptive statement, and call-to-action buttons welcoming visitors.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Eyebrow */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Small Eyebrow Label
                    </label>
                    <input
                      type="text"
                      value={content.hero.eyebrow}
                      onChange={(e) => handleFieldChange('hero', 'eyebrow', e.target.value)}
                      placeholder="e.g. Architecture • Spatial Form • Interior Design"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  {/* Heading Line 1 */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Main Heading — Line 1 *
                    </label>
                    <input
                      type="text"
                      value={content.hero.headingLine1}
                      onChange={(e) => handleFieldChange('hero', 'headingLine1', e.target.value)}
                      placeholder="e.g. Luxury Spaces."
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] font-medium"
                    />
                  </div>

                  {/* Heading Line 2 */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Main Heading — Line 2 (Italicized Accent) *
                    </label>
                    <input
                      type="text"
                      value={content.hero.headingLine2}
                      onChange={(e) => handleFieldChange('hero', 'headingLine2', e.target.value)}
                      placeholder="e.g. Timeless Experiences."
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] font-serif italic"
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Hero Narrative Description
                    </label>
                    <textarea
                      rows={3}
                      value={content.hero.description}
                      onChange={(e) => handleFieldChange('hero', 'description', e.target.value)}
                      placeholder="Introductory architectural overview statement..."
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] leading-relaxed"
                    />
                  </div>

                  {/* Primary Button Text */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Primary Button Label
                    </label>
                    <input
                      type="text"
                      value={content.hero.primaryBtnText}
                      onChange={(e) => handleFieldChange('hero', 'primaryBtnText', e.target.value)}
                      placeholder="e.g. View Portfolio"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  {/* Primary Button Link */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Primary Button Destination
                    </label>
                    <input
                      type="text"
                      value={content.hero.primaryBtnHref}
                      onChange={(e) => handleFieldChange('hero', 'primaryBtnHref', e.target.value)}
                      placeholder="e.g. /#portfolio"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  {/* Secondary Button Text */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Secondary Button Label
                    </label>
                    <input
                      type="text"
                      value={content.hero.secondaryBtnText}
                      onChange={(e) => handleFieldChange('hero', 'secondaryBtnText', e.target.value)}
                      placeholder="e.g. Book Consultation"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  {/* Secondary Button Link */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Secondary Button Destination
                    </label>
                    <input
                      type="text"
                      value={content.hero.secondaryBtnHref}
                      onChange={(e) => handleFieldChange('hero', 'secondaryBtnHref', e.target.value)}
                      placeholder="e.g. /#contact"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>

                {/* Imagery & Atmospheric Options */}
                <div className="space-y-4 pt-4 border-t border-[#EAE4DC]">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-[#161514] font-bold">
                    Hero Atmospheric Background & Wordmark
                  </h3>

                  <div className="flex flex-col md:flex-row gap-5 items-start">
                    {/* Background Preview */}
                    <div className="relative w-48 aspect-[16/10] rounded-xl overflow-hidden border border-[#EAE4DC] bg-white shrink-0 shadow-sm">
                      <img
                        src={content.hero.bgImage || '/images/placeholder.jpg'}
                        alt="Hero background preview"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 space-y-3 w-full">
                      <div className="space-y-1">
                        <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                          Hero Background Image URL
                        </label>
                        <input
                          type="text"
                          value={content.hero.bgImage}
                          onChange={(e) => handleFieldChange('hero', 'bgImage', e.target.value)}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-xs font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                        />
                      </div>

                      <div className="flex items-center gap-4">
                        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#EAE4DC] hover:border-[#161514] text-[#161514] text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors shadow-sm">
                          {uploadingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UploadCloud className="w-3.5 h-3.5 text-[#B65E3E]" />}
                          <span>Upload New Hero Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, 'hero', 'bgImage')}
                            className="hidden"
                            disabled={uploadingImage}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                    {/* Overlay Opacity */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Overlay Opacity (0.1 to 0.9)
                      </label>
                      <input
                        type="text"
                        value={content.hero.overlayOpacity}
                        onChange={(e) => handleFieldChange('hero', 'overlayOpacity', e.target.value)}
                        placeholder="0.65"
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    {/* Decorative Wordmark */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Background Decorative Wordmark
                      </label>
                      <input
                        type="text"
                        value={content.hero.wordmark}
                        onChange={(e) => handleFieldChange('hero', 'wordmark', e.target.value)}
                        placeholder="AVAAT"
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ABOUT SECTION */}
            {activeTab === 'about' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-[#EAE4DC] pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Section 02</span>
                  <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                    About AVAAT Atelier & Philosophy
                  </h2>
                  <p className="text-xs font-mono text-[#161514]/60 mt-1">
                    Manage studio narrative paragraphs, firm ethos, and consultation triggers.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Eyebrow
                    </label>
                    <input
                      type="text"
                      value={content.about.eyebrow}
                      onChange={(e) => handleFieldChange('about', 'eyebrow', e.target.value)}
                      placeholder="Who We Are"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Main Section Heading
                    </label>
                    <input
                      type="text"
                      value={content.about.heading}
                      onChange={(e) => handleFieldChange('about', 'heading', e.target.value)}
                      placeholder="Designing Spaces That Tell Stories"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold block">
                    Narrative Paragraphs (Displayed in Sequence)
                  </label>

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <span className="text-[11px] font-mono text-[#161514]/50">Paragraph 1 — Studio Core Belief</span>
                      <textarea
                        rows={3}
                        value={content.about.paragraph1}
                        onChange={(e) => handleFieldChange('about', 'paragraph1', e.target.value)}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-mono text-[#161514]/50">Paragraph 2 — Client Dialogue</span>
                      <textarea
                        rows={3}
                        value={content.about.paragraph2}
                        onChange={(e) => handleFieldChange('about', 'paragraph2', e.target.value)}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-mono text-[#161514]/50">Paragraph 3 — Architectural Precision</span>
                      <textarea
                        rows={3}
                        value={content.about.paragraph3}
                        onChange={(e) => handleFieldChange('about', 'paragraph3', e.target.value)}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[11px] font-mono text-[#161514]/50">Paragraph 4 — Commitment to Excellence</span>
                      <textarea
                        rows={3}
                        value={content.about.paragraph4}
                        onChange={(e) => handleFieldChange('about', 'paragraph4', e.target.value)}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Button Label
                    </label>
                    <input
                      type="text"
                      value={content.about.btnText}
                      onChange={(e) => handleFieldChange('about', 'btnText', e.target.value)}
                      placeholder="Book Consultation"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Button Destination
                    </label>
                    <input
                      type="text"
                      value={content.about.btnHref}
                      onChange={(e) => handleFieldChange('about', 'btnHref', e.target.value)}
                      placeholder="/#contact"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. SERVICES SECTION */}
            {activeTab === 'services' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-[#EAE4DC] pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Section 03</span>
                  <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                    Services & Architectural Scope Presentation
                  </h2>
                  <p className="text-xs font-mono text-[#161514]/60 mt-1">
                    Manage the section introductory header and call-to-action button.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
                  <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <strong>Service Records Note:</strong> Individual discipline cards and capabilities remain connected to the dedicated{' '}
                    <a href="/admin/services" className="underline font-semibold hover:text-amber-950">
                      Studio Services Management
                    </a>{' '}
                    module to avoid duplicated records.
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Eyebrow
                    </label>
                    <input
                      type="text"
                      value={content.services.eyebrow}
                      onChange={(e) => handleFieldChange('services', 'eyebrow', e.target.value)}
                      placeholder="Scope & Practice"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={content.services.heading}
                      onChange={(e) => handleFieldChange('services', 'heading', e.target.value)}
                      placeholder="Architectural Disciplines"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] font-medium"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Introductory Description
                    </label>
                    <textarea
                      rows={3}
                      value={content.services.description}
                      onChange={(e) => handleFieldChange('services', 'description', e.target.value)}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Explore All Button Text
                    </label>
                    <input
                      type="text"
                      value={content.services.btnText}
                      onChange={(e) => handleFieldChange('services', 'btnText', e.target.value)}
                      placeholder="Explore All Disciplines"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Button Link Destination
                    </label>
                    <input
                      type="text"
                      value={content.services.btnHref}
                      onChange={(e) => handleFieldChange('services', 'btnHref', e.target.value)}
                      placeholder="/services"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 4. PORTFOLIO SECTION */}
            {activeTab === 'portfolio' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-[#EAE4DC] pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Section 04</span>
                  <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                    Portfolio Header & Monograph Framing
                  </h2>
                  <p className="text-xs font-mono text-[#161514]/60 mt-1">
                    Curate the introduction framing the public architectural projects collection.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-900">
                  <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <div>
                    <strong>Projects Directory Note:</strong> Project case studies, cover imagery, and specifications continue coming directly from the{' '}
                    <a href="/admin/projects" className="underline font-semibold hover:text-amber-950">
                      Projects Management
                    </a>{' '}
                    registry.
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Eyebrow
                    </label>
                    <input
                      type="text"
                      value={content.portfolio.eyebrow}
                      onChange={(e) => handleFieldChange('portfolio', 'eyebrow', e.target.value)}
                      placeholder="Architectural Portfolio"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={content.portfolio.heading}
                      onChange={(e) => handleFieldChange('portfolio', 'heading', e.target.value)}
                      placeholder="Selected Projects"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] font-medium"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Introductory Description
                    </label>
                    <textarea
                      rows={3}
                      value={content.portfolio.description}
                      onChange={(e) => handleFieldChange('portfolio', 'description', e.target.value)}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 5. PROCESS SECTION */}
            {activeTab === 'process' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-[#EAE4DC] pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Section 05</span>
                  <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                    Design Methodology & Process Steps
                  </h2>
                  <p className="text-xs font-mono text-[#161514]/60 mt-1">
                    Edit the 5 phases of your architectural journey from discovery to turnkey handover.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Eyebrow
                    </label>
                    <input
                      type="text"
                      value={content.process.eyebrow}
                      onChange={(e) => handleFieldChange('process', 'eyebrow', e.target.value)}
                      placeholder="Methodology"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={content.process.heading}
                      onChange={(e) => handleFieldChange('process', 'heading', e.target.value)}
                      placeholder="Our Design Journey"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] font-medium"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Introductory Description
                    </label>
                    <textarea
                      rows={2}
                      value={content.process.description}
                      onChange={(e) => handleFieldChange('process', 'description', e.target.value)}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>

                {/* Steps List */}
                <div className="space-y-4 pt-4 border-t border-[#EAE4DC]">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-[#161514] font-bold">
                    Individual Process Phases
                  </h3>

                  <div className="space-y-4">
                    {content.process.steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-white border border-[#EAE4DC] space-y-3 shadow-xs"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-[#B65E3E]/10 border border-[#B65E3E]/20 flex items-center justify-center font-mono text-xs font-bold text-[#B65E3E]">
                            {step.number}
                          </span>
                          <input
                            type="text"
                            value={step.title}
                            onChange={(e) => handleProcessStepChange(idx, 'title', e.target.value)}
                            placeholder={`Phase ${idx + 1} Title`}
                            className="flex-1 bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-3.5 py-1.5 text-sm font-semibold text-[#161514] focus:outline-none focus:border-[#161514]"
                          />
                        </div>

                        <textarea
                          rows={2}
                          value={step.description}
                          onChange={(e) => handleProcessStepChange(idx, 'description', e.target.value)}
                          placeholder={`Phase ${idx + 1} architectural deliverables and scope description...`}
                          className="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-3.5 py-2 text-xs text-[#161514] focus:outline-none focus:border-[#161514] leading-relaxed"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. CONTACT SECTION */}
            {activeTab === 'contact' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-[#EAE4DC] pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Section 06</span>
                  <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                    Contact Information & Consultation Framing
                  </h2>
                  <p className="text-xs font-mono text-[#161514]/60 mt-1">
                    Manage direct studio phone lines, consultation intake headers, and physical studio locations.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Eyebrow
                    </label>
                    <input
                      type="text"
                      value={content.contact.eyebrow}
                      onChange={(e) => handleFieldChange('contact', 'eyebrow', e.target.value)}
                      placeholder="Initiate Dialogue"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={content.contact.heading}
                      onChange={(e) => handleFieldChange('contact', 'heading', e.target.value)}
                      placeholder="Begin Your Project"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] font-medium"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Section Subtitle / Description
                    </label>
                    <textarea
                      rows={2}
                      value={content.contact.description}
                      onChange={(e) => handleFieldChange('contact', 'description', e.target.value)}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Form Heading
                    </label>
                    <input
                      type="text"
                      value={content.contact.formHeading}
                      onChange={(e) => handleFieldChange('contact', 'formHeading', e.target.value)}
                      placeholder="Book Consultation"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Form Submit Button Text
                    </label>
                    <input
                      type="text"
                      value={content.contact.formBtnText}
                      onChange={(e) => handleFieldChange('contact', 'formBtnText', e.target.value)}
                      placeholder="Submit Project Brief"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Studio Phone
                    </label>
                    <input
                      type="text"
                      value={content.contact.phone}
                      onChange={(e) => handleFieldChange('contact', 'phone', e.target.value)}
                      placeholder="+91 79762 67147"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Studio Email
                    </label>
                    <input
                      type="email"
                      value={content.contact.email}
                      onChange={(e) => handleFieldChange('contact', 'email', e.target.value)}
                      placeholder="contact@avaat.design"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Physical Studio Address
                    </label>
                    <input
                      type="text"
                      value={content.contact.address}
                      onChange={(e) => handleFieldChange('contact', 'address', e.target.value)}
                      placeholder="AVAAT Studio, Jodhpur, Rajasthan, India"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Google Maps Pin / Embed URL
                    </label>
                    <input
                      type="url"
                      value={content.contact.googleMapsUrl}
                      onChange={(e) => handleFieldChange('contact', 'googleMapsUrl', e.target.value)}
                      placeholder="https://www.google.com/maps/place/..."
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-xs font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 7. NAVIGATION & HEADER */}
            {activeTab === 'nav' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-[#EAE4DC] pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Section 07</span>
                  <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                    Top Navigation & Brand Identity
                  </h2>
                  <p className="text-xs font-mono text-[#161514]/60 mt-1">
                    Manage studio brand name text, navigation menu labels, and header consultation CTA.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Brand Name (Header Wordmark)
                    </label>
                    <input
                      type="text"
                      value={content.nav.brandTitle}
                      onChange={(e) => handleFieldChange('nav', 'brandTitle', e.target.value)}
                      placeholder="AVAAT Design"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Studio Tagline
                    </label>
                    <input
                      type="text"
                      value={content.nav.tagline}
                      onChange={(e) => handleFieldChange('nav', 'tagline', e.target.value)}
                      placeholder="Architecture & Interior Studio"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Header Consultation CTA Button Text
                    </label>
                    <input
                      type="text"
                      value={content.nav.ctaText}
                      onChange={(e) => handleFieldChange('nav', 'ctaText', e.target.value)}
                      placeholder="Book Consultation"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Header CTA Destination
                    </label>
                    <input
                      type="text"
                      value={content.nav.ctaHref}
                      onChange={(e) => handleFieldChange('nav', 'ctaHref', e.target.value)}
                      placeholder="/#contact"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-[#EAE4DC]">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-[#161514] font-bold">
                    Navigation Bar Link Labels
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {content.nav.links.map((link, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-white border border-[#EAE4DC] space-y-1.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#161514]/50">
                          Link {idx + 1} ({link.href})
                        </span>
                        <input
                          type="text"
                          value={link.label}
                          onChange={(e) => handleNavLinkChange(idx, e.target.value)}
                          className="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-lg px-3 py-1.5 text-xs text-[#161514] focus:outline-none focus:border-[#161514]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 8. FOOTER SECTION */}
            {activeTab === 'footer' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-[#EAE4DC] pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Section 08</span>
                  <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                    Footer & Social Media Presences
                  </h2>
                  <p className="text-xs font-mono text-[#161514]/60 mt-1">
                    Manage footer banner typography, studio statement, copyright notice, and social connections.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Giant Footer Architectural Wordmark
                    </label>
                    <input
                      type="text"
                      value={content.footer.wordmark}
                      onChange={(e) => handleFieldChange('footer', 'wordmark', e.target.value)}
                      placeholder="AVAAT"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514] font-bold tracking-widest"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Brand Display Title
                    </label>
                    <input
                      type="text"
                      value={content.footer.brandTitle}
                      onChange={(e) => handleFieldChange('footer', 'brandTitle', e.target.value)}
                      placeholder="Avaat Design"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Footer Summary Statement
                    </label>
                    <textarea
                      rows={2}
                      value={content.footer.description}
                      onChange={(e) => handleFieldChange('footer', 'description', e.target.value)}
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Copyright Notice
                    </label>
                    <input
                      type="text"
                      value={content.footer.copyright}
                      onChange={(e) => handleFieldChange('footer', 'copyright', e.target.value)}
                      placeholder="© 2026 AVAAT Design Studio. All architectural rights reserved."
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Instagram Profile URL
                    </label>
                    <input
                      type="url"
                      value={content.footer.instagramUrl}
                      onChange={(e) => handleFieldChange('footer', 'instagramUrl', e.target.value)}
                      placeholder="https://www.instagram.com/avaatdesigns/"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-xs font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      WhatsApp Direct Link
                    </label>
                    <input
                      type="url"
                      value={content.footer.whatsappUrl}
                      onChange={(e) => handleFieldChange('footer', 'whatsappUrl', e.target.value)}
                      placeholder="https://wa.me/917976267147"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-xs font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 9. SEO & META TAGS */}
            {activeTab === 'seo' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div className="border-b border-[#EAE4DC] pb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B65E3E]">Section 09</span>
                  <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                    Search Engine Optimization (SEO) & Social Sharing
                  </h2>
                  <p className="text-xs font-mono text-[#161514]/60 mt-1">
                    Control how the AVAAT homepage ranks on search engines and displays across messaging apps and social previews.
                  </p>
                </div>

                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Homepage Meta Title *
                    </label>
                    <input
                      type="text"
                      value={content.seo.metaTitle}
                      onChange={(e) => handleFieldChange('seo', 'metaTitle', e.target.value)}
                      placeholder="AVAAT Design | Premium Architectural & Interior Design Agency"
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                    <p className="text-[11px] font-mono text-[#161514]/50">Recommended length: 50–65 characters.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Meta Description *
                    </label>
                    <textarea
                      rows={3}
                      value={content.seo.metaDescription}
                      onChange={(e) => handleFieldChange('seo', 'metaDescription', e.target.value)}
                      placeholder="Concise overview description indexed by Google..."
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                    <p className="text-[11px] font-mono text-[#161514]/50">Recommended length: 140–160 characters.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-[#EAE4DC]">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Open Graph / Social Sharing Title
                      </label>
                      <input
                        type="text"
                        value={content.seo.ogTitle}
                        onChange={(e) => handleFieldChange('seo', 'ogTitle', e.target.value)}
                        placeholder="AVAAT Design — Architecture & Interior Studio"
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Open Graph / Social Sharing Image URL
                      </label>
                      <input
                        type="text"
                        value={content.seo.ogImage}
                        onChange={(e) => handleFieldChange('seo', 'ogImage', e.target.value)}
                        placeholder="/og-image.jpg"
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-xs font-mono text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>

                    <div className="space-y-1.5 md:col-span-2">
                      <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                        Open Graph Social Description
                      </label>
                      <textarea
                        rows={2}
                        value={content.seo.ogDescription}
                        onChange={(e) => handleFieldChange('seo', 'ogDescription', e.target.value)}
                        className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================== */}
            {/* 10. LEGAL PAGES (TERMS & CONDITIONS / PRIVACY POLICY)      */}
            {/* ========================================================== */}
            {activeTab === 'legal' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="border-b border-[#EAE4DC] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-cormorant text-2xl font-bold text-[#161514]">
                      Legal Pages (Terms &amp; Conditions / Privacy Policy)
                    </h2>
                    <p className="text-xs font-mono text-[#161514]/60 mt-1">
                      Edit, preview, and publish live legal documents stored in Supabase.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href={`/${activeLegalSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#EAE4DC] bg-white text-xs font-mono uppercase tracking-wider text-[#161514] hover:border-[#161514] transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#B65E3E]" />
                      <span>View Live</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleSaveLegalPage}
                      disabled={isPending}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#161514] hover:bg-[#B65E3E] text-[#FAF8F5] text-xs font-mono uppercase tracking-wider transition-all shadow-sm disabled:opacity-50"
                    >
                      {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                      <span>Save Legal Page</span>
                    </button>
                  </div>
                </div>

                {/* Sub-switcher between Terms & Conditions and Privacy Policy */}
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { slug: 'terms-and-conditions', label: 'Terms & Conditions' },
                      { slug: 'privacy-policy', label: 'Privacy Policy' },
                    ] as { slug: LegalPageSlug; label: string }[]
                  ).map((doc) => {
                    const isSelected = activeLegalSlug === doc.slug;
                    return (
                      <button
                        key={doc.slug}
                        type="button"
                        onClick={() => setActiveLegalSlug(doc.slug)}
                        className={`px-4 py-2 rounded-xl text-xs font-mono uppercase tracking-wider transition-all border ${
                          isSelected
                            ? 'bg-[#161514] text-[#FAF8F5] border-[#161514]'
                            : 'bg-white text-[#161514]/70 border-[#EAE4DC] hover:border-[#161514]/40'
                        }`}
                      >
                        {doc.label}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Document Title *
                    </label>
                    <input
                      type="text"
                      value={legalPages[activeLegalSlug].title}
                      onChange={(e) =>
                        setLegalPages((prev) => ({
                          ...prev,
                          [activeLegalSlug]: {
                            ...prev[activeLegalSlug],
                            title: e.target.value,
                          },
                        }))
                      }
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Subtitle / Summary
                    </label>
                    <input
                      type="text"
                      value={legalPages[activeLegalSlug].subtitle}
                      onChange={(e) =>
                        setLegalPages((prev) => ({
                          ...prev,
                          [activeLegalSlug]: {
                            ...prev[activeLegalSlug],
                            subtitle: e.target.value,
                          },
                        }))
                      }
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-2.5 text-sm text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono uppercase tracking-wider text-[#161514] font-semibold">
                      Document Content *
                    </label>
                    <textarea
                      rows={16}
                      value={legalPages[activeLegalSlug].content}
                      onChange={(e) =>
                        setLegalPages((prev) => ({
                          ...prev,
                          [activeLegalSlug]: {
                            ...prev[activeLegalSlug],
                            content: e.target.value,
                          },
                        }))
                      }
                      className="w-full bg-white border border-[#EAE4DC] rounded-xl px-4 py-3 text-xs font-mono leading-relaxed text-[#161514] focus:outline-none focus:border-[#161514]"
                    />
                    <p className="text-[11px] font-mono text-[#161514]/50">
                      Formatting supported: <code>## Section Heading</code>, <code>### Subheading</code>, <code>- Bullet item</code>, and blank lines between paragraphs.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* INTERACTIVE SECTION PREVIEW MODAL                              */}
      {/* ============================================================== */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#FAF8F5] border border-[#EAE4DC] rounded-3xl w-full max-w-5xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#EAE4DC] bg-[#FAF8F5] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono uppercase tracking-wider text-[#B65E3E] font-semibold">
                  Section Preview
                </span>
                <span className="text-xs text-[#161514]/40">•</span>
                <span className="font-cormorant text-xl font-bold text-[#161514]">
                  {SECTION_TABS.find((t) => t.id === activeTab)?.label}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center border border-[#EAE4DC] rounded-lg overflow-hidden bg-white">
                  <button
                    onClick={() => setPreviewDevice('desktop')}
                    className={`p-1.5 ${previewDevice === 'desktop' ? 'bg-[#161514] text-white' : 'text-[#161514]/60'}`}
                    title="Desktop Preview"
                  >
                    <Monitor className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPreviewDevice('mobile')}
                    className={`p-1.5 ${previewDevice === 'mobile' ? 'bg-[#161514] text-white' : 'text-[#161514]/60'}`}
                    title="Mobile Preview"
                  >
                    <Smartphone className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => setPreviewOpen(false)}
                  className="p-1.5 text-[#161514]/60 hover:text-[#161514] hover:bg-[#EAE4DC] rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Realistic Visual Mockup */}
            <div className="flex-1 overflow-y-auto p-6 md:p-12 bg-[#F4EFEB] flex justify-center">
              <div
                className={`transition-all duration-300 bg-[#FAF8F5] rounded-2xl border border-[#EAE4DC] shadow-md overflow-hidden ${
                  previewDevice === 'mobile' ? 'w-[375px]' : 'w-full max-w-4xl'
                }`}
              >
                {/* Hero Preview */}
                {activeTab === 'hero' && (
                  <div className="relative p-8 md:p-16 min-h-[420px] flex flex-col justify-end bg-gradient-to-t from-[#FAF8F5] via-[#FAF8F5]/90 to-transparent">
                    <div
                      className="absolute inset-0 bg-cover bg-center -z-10"
                      style={{ backgroundImage: `url(${content.hero.bgImage})` }}
                    />
                    <div
                      className="absolute inset-0 bg-[#FAF8F5] -z-10"
                      style={{ opacity: Number(content.hero.overlayOpacity) || 0.65 }}
                    />
                    <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#B65E3E] font-semibold mb-3">
                      {content.hero.eyebrow}
                    </span>
                    <h1 className="font-cormorant text-4xl sm:text-6xl text-[#161514] font-light leading-tight mb-4">
                      {content.hero.headingLine1} <br />
                      <span className="italic font-extralight text-[#161514]/75">
                        {content.hero.headingLine2}
                      </span>
                    </h1>
                    <p className="font-jost text-sm md:text-base text-[#161514]/70 max-w-xl mb-8 leading-relaxed">
                      {content.hero.description}
                    </p>
                    <div className="flex flex-wrap gap-4">
                      <button className="px-6 py-3 rounded-full bg-[#161514] text-[#FAF8F5] text-xs font-mono uppercase tracking-wider shadow">
                        {content.hero.primaryBtnText}
                      </button>
                      <button className="px-6 py-3 rounded-full bg-white/80 border border-[#EAE4DC] text-[#161514] text-xs font-mono uppercase tracking-wider">
                        {content.hero.secondaryBtnText}
                      </button>
                    </div>
                  </div>
                )}

                {/* About Preview */}
                {activeTab === 'about' && (
                  <div className="p-8 md:p-14 space-y-6">
                    <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#B65E3E] font-semibold">
                      {content.about.eyebrow}
                    </span>
                    <h2 className="font-cormorant text-3xl md:text-5xl text-[#161514] font-bold">
                      {content.about.heading}
                    </h2>
                    <div className="space-y-4 text-sm md:text-base text-[#161514]/75 leading-relaxed font-jost">
                      <p>{content.about.paragraph1}</p>
                      <p>{content.about.paragraph2}</p>
                      <p>{content.about.paragraph3}</p>
                      <p>{content.about.paragraph4}</p>
                    </div>
                    <button className="px-6 py-3 rounded-full bg-[#161514] text-[#FAF8F5] text-xs font-mono uppercase tracking-wider">
                      {content.about.btnText}
                    </button>
                  </div>
                )}

                {/* Services Preview */}
                {activeTab === 'services' && (
                  <div className="p-8 md:p-14 text-center space-y-4">
                    <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#B65E3E] font-semibold">
                      {content.services.eyebrow}
                    </span>
                    <h2 className="font-cormorant text-3xl md:text-5xl text-[#161514] font-bold">
                      {content.services.heading}
                    </h2>
                    <p className="text-sm md:text-base text-[#161514]/70 max-w-2xl mx-auto leading-relaxed">
                      {content.services.description}
                    </p>
                    <div className="pt-6">
                      <button className="px-6 py-3 rounded-full border border-[#EAE4DC] text-[#161514] text-xs font-mono uppercase tracking-wider">
                        {content.services.btnText}
                      </button>
                    </div>
                  </div>
                )}

                {/* Portfolio Preview */}
                {activeTab === 'portfolio' && (
                  <div className="p-8 md:p-14 space-y-4">
                    <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#B65E3E] font-semibold">
                      {content.portfolio.eyebrow}
                    </span>
                    <h2 className="font-cormorant text-3xl md:text-5xl text-[#161514] font-bold">
                      {content.portfolio.heading}
                    </h2>
                    <p className="text-sm md:text-base text-[#161514]/70 max-w-2xl leading-relaxed">
                      {content.portfolio.description}
                    </p>
                  </div>
                )}

                {/* Process Preview */}
                {activeTab === 'process' && (
                  <div className="p-8 md:p-14 space-y-8 text-center">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#B65E3E] font-semibold">
                        {content.process.eyebrow}
                      </span>
                      <h2 className="font-cormorant text-3xl md:text-5xl text-[#161514] font-bold mt-2">
                        {content.process.heading}
                      </h2>
                      <p className="text-sm text-[#161514]/70 max-w-xl mx-auto mt-2">
                        {content.process.description}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-left">
                      {content.process.steps.map((s, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-white border border-[#EAE4DC]">
                          <span className="font-mono text-xs font-bold text-[#B65E3E]">{s.number}</span>
                          <h4 className="font-cormorant text-lg font-bold text-[#161514] mt-1">{s.title}</h4>
                          <p className="text-xs text-[#161514]/60 mt-1 leading-relaxed">{s.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contact Preview */}
                {activeTab === 'contact' && (
                  <div className="p-8 md:p-14 space-y-6">
                    <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#B65E3E] font-semibold">
                      {content.contact.eyebrow}
                    </span>
                    <h2 className="font-cormorant text-3xl md:text-5xl text-[#161514] font-bold">
                      {content.contact.heading}
                    </h2>
                    <p className="text-sm text-[#161514]/70 max-w-xl">{content.contact.description}</p>
                    <div className="p-6 rounded-2xl bg-white border border-[#EAE4DC] space-y-4 max-w-md">
                      <h3 className="font-cormorant text-xl font-bold text-[#161514]">
                        {content.contact.formHeading}
                      </h3>
                      <input
                        disabled
                        placeholder="Your Name"
                        className="w-full bg-[#FAF8F5] border border-[#EAE4DC] rounded-xl px-3 py-2 text-xs"
                      />
                      <button className="w-full py-2.5 rounded-full bg-[#161514] text-white text-xs font-mono uppercase tracking-wider">
                        {content.contact.formBtnText}
                      </button>
                    </div>
                  </div>
                )}

                {/* Nav Preview */}
                {activeTab === 'nav' && (
                  <div className="p-6 md:p-8 space-y-4">
                    <div className="p-4 rounded-2xl bg-white border border-[#EAE4DC] flex items-center justify-between">
                      <div>
                        <span className="font-serif text-lg font-bold text-[#161514] uppercase">
                          {content.nav.brandTitle}
                        </span>
                        <span className="text-[9px] font-mono text-[#161514]/50 block uppercase">
                          {content.nav.tagline}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-mono">
                        {content.nav.links.map((l, i) => (
                          <span key={i} className="text-[#161514]/80">{l.label}</span>
                        ))}
                      </div>
                      <button className="px-4 py-2 rounded-full bg-[#161514] text-white text-[11px] font-mono uppercase">
                        {content.nav.ctaText}
                      </button>
                    </div>
                  </div>
                )}

                {/* Footer Preview */}
                {activeTab === 'footer' && (
                  <div className="p-8 md:p-12 space-y-6 bg-[#F4EFEB] text-center">
                    <p className="font-serif text-5xl md:text-7xl text-[#161514]/10 font-bold uppercase tracking-widest">
                      {content.footer.wordmark}
                    </p>
                    <h3 className="font-serif text-2xl font-bold text-[#161514] uppercase">
                      {content.footer.brandTitle}
                    </h3>
                    <p className="text-xs text-[#161514]/60 max-w-md mx-auto">{content.footer.description}</p>
                    <p className="text-[11px] font-mono text-[#161514]/40 pt-4 border-t border-[#EAE4DC]">
                      {content.footer.copyright}
                    </p>
                  </div>
                )}

                {/* SEO Preview */}
                {activeTab === 'seo' && (
                  <div className="p-8 md:p-14 space-y-6">
                    <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#B65E3E] font-semibold">
                      Google Search Card Preview
                    </span>
                    <div className="p-5 rounded-xl bg-white border border-[#EAE4DC] space-y-1.5 max-w-2xl font-sans">
                      <div className="text-xs text-zinc-500">https://avaat.design</div>
                      <div className="text-lg text-blue-800 font-medium hover:underline cursor-pointer">
                        {content.seo.metaTitle}
                      </div>
                      <div className="text-xs text-zinc-600 leading-relaxed">
                        {content.seo.metaDescription}
                      </div>
                    </div>
                  </div>
                )}

                {/* Legal Page Preview */}
                {activeTab === 'legal' && (
                  <div className="p-8 md:p-14 space-y-6">
                    <div className="pb-6 border-b border-[#EAE4DC]">
                      <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#B65E3E] font-semibold block mb-2">
                        AVAAT Designs • /{activeLegalSlug}
                      </span>
                      <h2 className="font-cormorant text-3xl md:text-4xl font-bold text-[#161514]">
                        {legalPages[activeLegalSlug].title}
                      </h2>
                      {legalPages[activeLegalSlug].subtitle && (
                        <p className="text-sm text-[#161514]/70 mt-2">
                          {legalPages[activeLegalSlug].subtitle}
                        </p>
                      )}
                    </div>
                    <div className="space-y-4">
                      {parseLegalContent(legalPages[activeLegalSlug].content).map((block, idx) => {
                        if (block.type === 'h2') {
                          return (
                            <h3 key={idx} className="font-cormorant text-2xl font-bold text-[#161514] pt-2">
                              {block.text}
                            </h3>
                          );
                        }
                        if (block.type === 'h3') {
                          return (
                            <h4 key={idx} className="font-cormorant text-lg font-semibold text-[#161514]">
                              {block.text}
                            </h4>
                          );
                        }
                        if (block.type === 'ul') {
                          return (
                            <ul key={idx} className="list-disc pl-5 space-y-1.5 text-sm text-[#161514]/75">
                              {block.items.map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          );
                        }
                        return (
                          <p key={idx} className="text-sm text-[#161514]/75 leading-relaxed">
                            {block.text}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-[#EAE4DC] bg-[#FAF8F5] flex items-center justify-end gap-3 shrink-0">
              <button
                onClick={() => setPreviewOpen(false)}
                className="px-5 py-2 rounded-full border border-[#EAE4DC] text-xs font-mono uppercase text-[#161514]"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  setPreviewOpen(false);
                  if (activeTab === 'legal') {
                    handleSaveLegalPage();
                  } else {
                    handlePublishLive();
                  }
                }}
                className="px-6 py-2 rounded-full bg-[#161514] text-[#FAF8F5] text-xs font-mono uppercase hover:bg-[#B65E3E]"
              >
                {activeTab === 'legal' ? 'Save Legal Page' : 'Publish Live Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
