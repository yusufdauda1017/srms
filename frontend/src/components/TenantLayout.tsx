import React from 'react';

interface TenantLayoutProps {
  children: React.ReactNode;
}

/**
 * TenantLayout - Used for institution portal pages
 * Features: Simple layout with main content area
 */
export function TenantLayout({ children }: TenantLayoutProps) {
  return (
    <div className="flex h-screen flex-col bg-gray-50 dark:bg-gray-950">
      <main className="flex-1 overflow-y-auto">
        <div className="p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
