/**
 * Footer Component - Minimal footer for admin portal
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 h-10 flex items-center justify-center px-4">
      <p className="text-xs text-gray-500 dark:text-gray-400">
        © {currentYear} SRMS. All rights reserved.
      </p>
    </footer>
  );
}
