'use client';

import React, { useState } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#181615] font-jost flex flex-col md:flex-row relative overflow-hidden">
      {/* Subtle architectural drafting grid background */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.03] z-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, #181615 1px, transparent 1px),
            linear-gradient(to bottom, #181615 1px, transparent 1px)
          `,
          backgroundSize: '36px 36px'
        }}
      />

      {/* Subtle architectural atmospheric ambient glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#A67C37]/5 rounded-full blur-[140px] pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-[450px] h-[450px] bg-[#E8DEC8]/30 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* Sidebar navigation */}
      <AdminSidebar
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        isCollapsed={isCollapsed}
        setIsCollapsed={setIsCollapsed}
      />

      {/* Workspace panel content wrapper */}
      <div className="flex-1 flex flex-col min-w-0 z-10 relative">
        <AdminHeader setMobileSidebarOpen={setMobileSidebarOpen} />

        <main className="flex-1 p-6 md:p-8 overflow-y-auto relative">
          {children}
        </main>
      </div>
    </div>
  );
}
