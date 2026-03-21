import React from 'react';

interface LandingLayoutProps {
  children: React.ReactNode;
}

/**
 * LandingLayout - Used for public landing pages
 * Features: Full-width content
 */
export function LandingLayout({ children }: LandingLayoutProps) {
  return (
    <div className="flex h-screen flex-col bg-white dark:bg-gray-950">
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
