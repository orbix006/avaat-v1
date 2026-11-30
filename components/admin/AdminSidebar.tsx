'use client';
/* eslint-disable @next/next/no-img-element */

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Inbox,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  Compass,
  FileEdit
} from 'lucide-react';
import { signOut, getAdminProfile } from '@/lib/auth';

interface SidebarItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const sidebarItems: SidebarItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Website Content', href: '/admin/content', icon: FileEdit },
  { label: 'Projects', href: '/admin/projects', icon: Building2 },
  { label: 'Services', href: '/admin/services', icon: Compass },
  { label: 'Leads', href: '/admin/leads', icon: Inbox },
];

interface AdminSidebarProps {
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (_open: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (_collapsed: boolean) => void;
}

export function AdminSidebar({
  mobileSidebarOpen,
  setMobileSidebarOpen,
  isCollapsed,
  setIsCollapsed,
}: AdminSidebarProps) {
  const [fullName, setFullName] = useState<string>('Avaat Studio');
  const [role, setRole] = useState<string>('Architectural Director');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const fetchProfile = async () => {
      const profile = await getAdminProfile();
      if (profile) {
        setFullName(profile.full_name || 'Avaat Studio');
        setRole(profile.role || 'Architectural Director');
        setAvatarUrl(profile.avatar_url);
      }
    };

    fetchProfile();

    if (typeof window !== 'undefined') {
      window.addEventListener('admin-profile-updated', fetchProfile);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('admin-profile-updated', fetchProfile);
      }
    };
  }, []);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    await signOut();
    router.push('/admin/login');
    router.refresh();
  };

  const sidebarWidthClass = isCollapsed ? 'md:w-20' : 'md:w-64';

  return (
    <>
      {/* Desktop Sidebar */}
      <aside 
        className={`hidden md:flex flex-col h-screen bg-[#F3EFEA] border-r border-[#E6E0D6] shrink-0 z-30 relative justify-between transition-all duration-300 ${sidebarWidthClass}`}
      >
        {/* Toggle Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-7 -right-3.5 bg-[#FFFFFF] border border-[#E6E0D6] hover:border-[#181615] text-[#181615] p-1 rounded-full shadow-sm z-40 transition-colors focus:outline-none"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>

        <div>
          {/* Logo Header */}
          <div className={`h-20 flex flex-col justify-center border-b border-[#E6E0D6] transition-all duration-300 ${isCollapsed ? 'px-4 items-center' : 'px-6'}`}>
            <Link href="/" className="flex items-center gap-3 group">
              <img
                src="/images/logo.png"
                alt="Avaat Design Logo"
                className={`h-8 w-auto object-contain transition-all duration-300 ${isCollapsed ? 'scale-75' : ''}`}
              />
              {!isCollapsed && (
                <span className="font-cormorant text-sm tracking-wider text-[#181615] group-hover:text-[#A67C37] transition-colors duration-300 font-bold uppercase">
                  Avaat Studio
                </span>
              )}
              {!isCollapsed && (
                <span className="text-[8px] bg-[#181615] text-[#FAF8F5] font-mono px-1.5 py-0.5 tracking-wider uppercase rounded whitespace-nowrap">
                  Admin
                </span>
              )}
            </Link>
            {!isCollapsed && (
              <span className="text-[9px] font-mono text-[#6E685F] tracking-widest uppercase mt-0.5 animate-in fade-in duration-300">
                Architecture & Interiors
              </span>
            )}
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1.5">
            {sidebarItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center rounded-lg text-xs font-mono tracking-wider uppercase transition-all duration-200 group relative ${
                    isCollapsed ? 'justify-center p-3' : 'justify-between px-3.5 py-2.5'
                  } ${
                    isActive
                      ? 'bg-[#181615] text-[#FAF8F5] font-semibold shadow-sm'
                      : 'text-[#181615]/75 hover:text-[#181615] hover:bg-[#E6E0D6]/50'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-105 ${isActive ? 'text-[#FAF8F5]' : 'text-[#A67C37]'}`} />
                    {!isCollapsed && <span className="animate-in fade-in duration-300">{item.label}</span>}
                  </div>
                  {!isCollapsed && isActive && <ChevronRight className="w-3.5 h-3.5 text-[#FAF8F5]/80 animate-in fade-in duration-300" />}

                  {/* Tooltip on Hover in Collapsed Mode */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-3 px-3 py-1.5 bg-[#181615] text-[#FAF8F5] text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-lg">
                      {item.label}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Profile */}
        <div className={`p-4 border-t border-[#E6E0D6] bg-[#E6E0D6]/25 transition-all duration-300 ${isCollapsed ? 'flex justify-center' : ''}`}>
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3 min-w-0">
              {avatarUrl ? (
                <img 
                  src={avatarUrl} 
                  alt={fullName} 
                  className="w-8 h-8 rounded-full object-cover border border-[#E6E0D6] shrink-0" 
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#F6F0E4] border border-[#E8DEC8] flex items-center justify-center text-[#A67C37] font-bold text-xs shrink-0">
                  {fullName[0]?.toUpperCase() || 'A'}
                </div>
              )}
              {!isCollapsed && (
                <div className="flex flex-col min-w-0 animate-in fade-in duration-300">
                  <span className="text-xs font-semibold text-[#181615] truncate">{fullName}</span>
                  <span className="text-[10px] font-mono text-[#6E685F] truncate">{role}</span>
                </div>
              )}
            </div>
            {!isCollapsed && (
              <button
                onClick={handleLogout}
                className="p-1.5 text-[#6E685F] hover:text-red-600 rounded hover:bg-red-50 transition-all animate-in fade-in duration-300"
                title="Secure Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
          {isCollapsed && (
            <button
              onClick={handleLogout}
              className="mt-3 p-1.5 text-[#6E685F] hover:text-red-600 rounded hover:bg-red-50 transition-all"
              title="Secure Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer (Overlay and Menu) */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden flex">
          <div className="w-64 bg-[#F3EFEA] border-r border-[#E6E0D6] h-full flex flex-col justify-between p-4 animate-in slide-in-from-left duration-250">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-6 border-b border-[#E6E0D6]">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/images/logo.png"
                    alt="Avaat Design Logo"
                    className="h-7 w-auto object-contain"
                  />
                  <span className="font-cormorant text-sm tracking-wider text-[#181615] font-bold uppercase">
                    Avaat Studio
                  </span>
                  <span className="text-[8px] bg-[#181615] text-[#FAF8F5] font-mono px-1.5 py-0.5 tracking-wider uppercase rounded">Admin</span>
                </div>
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1.5 text-[#6E685F] hover:text-[#181615] hover:bg-[#E6E0D6] rounded-full focus:outline-none"
                  aria-label="Close drawer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav className="mt-6 space-y-1.5">
                {sidebarItems.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileSidebarOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-mono tracking-wider uppercase transition-all ${
                        isActive
                          ? 'bg-[#181615] text-[#FAF8F5] font-semibold'
                          : 'text-[#181615]/75 hover:text-[#181615] hover:bg-[#E6E0D6]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-[#FAF8F5]' : 'text-[#A67C37]'}`} />
                        <span>{item.label}</span>
                      </div>
                      {isActive && <ChevronRight className="w-3.5 h-3.5 text-[#FAF8F5]/80" />}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Mobile Drawer Footer */}
            <div className="pt-4 border-t border-[#E6E0D6] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#F6F0E4] border border-[#E8DEC8] flex items-center justify-center text-[#A67C37] font-bold text-xs">
                  {fullName[0]?.toUpperCase() || 'A'}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#181615]">{fullName}</span>
                  <span className="text-[10px] font-mono text-[#6E685F]">{role}</span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-1.5 text-[#6E685F] hover:text-red-600 rounded"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileSidebarOpen(false)} />
        </div>
      )}
    </>
  );
}
