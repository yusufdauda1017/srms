import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Footer } from './Footer';
import { useSidebar } from '@contexts/SidebarContext';

interface AdminLayoutProps {
  children: React.ReactNode;
}

/**
 * AdminLayout - Main layout component for superadmin portal
 * Structure: Header (top) | Sidebar (left) + Content (center) | Footer (bottom)
 */
export function AdminLayout({ children }: AdminLayoutProps) {
  const { isCollapsed } = useSidebar();

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-950">
      {/* Header - Fixed Height (h-16 = 64px) */}
      <Header />

      {/* Main Container - Sidebar (fixed) + Content (flex) */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Fixed positioned, no space in flex */}
        <Sidebar />

        {/* Content Area - No margins since sidebar is fixed positioned */}
        <main className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${isCollapsed ? 'lg:ml-20' : 'lg:ml-60'}`}>
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4 sm:p-6 lg:p-8 mx-2 sm:mx-5 lg:mx-8">
              {children}
            </div>
          </div>

          {/* Footer */}
          <Footer />
        </main>
      </div>
    </div>
  );
}
