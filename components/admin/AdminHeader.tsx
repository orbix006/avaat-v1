'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { 
  Bell, 
  Search, 
  Menu,
  ExternalLink
} from 'lucide-react';

const headerTitles: Record<string, string> = {
  '/admin/dashboard': 'Studio Dashboard',
  '/admin/content': 'Website Content Management (CMS)',
  '/admin/projects': 'Projects Directory',
  '/admin/services': 'Studio Services',
  '/admin/leads': 'Consultation Inquiries',
};

interface AdminHeaderProps {
  setMobileSidebarOpen: (_open: boolean) => void;
}

export function AdminHeader({ setMobileSidebarOpen }: AdminHeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const pathname = usePathname();

  const activeTitle = headerTitles[pathname] || 'Studio Workspace';

  return (
    <>
      {/* Mobile Top bar header */}
      <header className="md:hidden w-full bg-[#FAF8F5] border-b border-[#E6E0D6] px-4 py-3 flex items-center justify-between z-20 relative">
        <div className="flex items-center gap-2.5">
          <Image
            src="/images/logo.png"
            alt="Avaat Design Logo"
            width={24}
            height={24}
            className="h-6 w-auto object-contain"
            priority
          />
          <span className="font-cormorant text-sm tracking-wider text-[#181615] font-bold uppercase">
            Avaat Studio
          </span>
          <span className="text-[8px] bg-[#181615] text-[#FAF8F5] px-1.5 py-0.5 tracking-wider uppercase rounded font-mono">Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/#portfolio"
            target="_blank"
            className="p-1.5 text-xs font-mono uppercase tracking-wider text-[#181615] hover:text-[#A67C37] rounded border border-[#E6E0D6] bg-[#FFFFFF] transition-colors"
            title="View Live Portfolio"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 text-[#181615] hover:text-[#A67C37] transition-colors focus:outline-none"
            aria-label="Open navigation drawer"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Desktop / Tablet Header */}
      <header className="hidden md:flex items-center justify-between h-20 px-8 border-b border-[#E6E0D6] bg-[#FAF8F5]/90 sticky top-0 backdrop-blur-md z-20">
        {/* Dynamic page title */}
        <div>
          <h1 className="font-cormorant text-2xl font-bold tracking-wide text-[#181615]">
            {activeTitle}
          </h1>
          <p className="text-[10px] font-mono text-[#6E685F] tracking-widest uppercase">
            Avaat Architecture & Interior Design Studio
          </p>
        </div>

        {/* Right side operational widgets */}
        <div className="flex items-center gap-4">
          {/* Quick link to live public site portfolio */}
          <Link
            href="/#portfolio"
            target="_blank"
            className="group inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#181615] hover:text-[#FAF8F5] hover:bg-[#181615] px-3.5 py-1.5 rounded-full border border-[#E6E0D6] hover:border-[#181615] transition-all bg-[#FFFFFF] shadow-sm"
            title="View Live Public Portfolio"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#A67C37] group-hover:text-[#FAF8F5] transition-colors" />
            <span>View Public Portfolio</span>
          </Link>

          {/* Quick Search Input */}
          <div className="relative group">
            <Search className="w-3.5 h-3.5 text-[#6E685F] absolute left-3 top-1/2 -translate-y-1/2 group-focus-within:text-[#181615] transition-colors" />
            <input
              type="text"
              placeholder="Search studio assets..."
              className="bg-[#F3EFEA] border border-[#E6E0D6] text-xs font-mono text-[#181615] rounded-full pl-8 pr-4 py-1.5 w-52 focus:outline-none focus:border-[#181615] focus:ring-1 focus:ring-[#181615] transition-all duration-300 placeholder:text-[#6E685F]/70"
            />
          </div>

          {/* Notification dropdown toggle */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-[#6E685F] hover:text-[#181615] rounded-full hover:bg-[#E6E0D6]/50 transition-all focus:outline-none"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#A67C37] rounded-full ring-2 ring-[#FAF8F5]" />
            </button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 mt-3 w-80 bg-[#FFFFFF] border border-[#E6E0D6] rounded-xl shadow-xl py-2 z-40 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-[#E6E0D6] flex justify-between items-center">
                    <span className="text-xs font-mono font-semibold text-[#181615] tracking-wider uppercase">Notifications</span>
                    <span className="text-[10px] bg-[#181615] text-[#FAF8F5] font-mono px-1.5 py-0.5 rounded">All Systems Normal</span>
                  </div>
                  <div className="p-3 text-xs text-[#6E685F]">
                    Database connected. Portfolio sync is operational.
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
