import React from "react";
import { MainNav } from "./MainNav";
import { UserMenu } from "./UserMenu";

interface AppShellProps {
  children: React.ReactNode;
  navigationItems: Array<{ label: string; href: string; isActive?: boolean }>;
  user?: { name: string; avatarUrl?: string; email?: string };
  onNavigate?: (href: string) => void;
  onLogout?: () => void;
  onToggleTheme?: () => void;
  isDarkMode?: boolean;
  isZenMode?: boolean;
}

export function AppShell({
  children,
  navigationItems,
  user,
  onNavigate,
  onLogout,
  onToggleTheme,
  isDarkMode,
  isZenMode,
}: AppShellProps) {
  return (
    <div
      className={`min-h-screen bg-[#F7F6F3] dark:bg-[#111111] transition-colors duration-300 font-sans text-stone-900 dark:text-stone-100 ${isDarkMode ? "dark" : ""}`}
    >
      {!isZenMode && (
        <MainNav
          items={navigationItems}
          onNavigate={onNavigate}
          onToggleTheme={onToggleTheme}
          isDarkMode={isDarkMode}
        >
          <UserMenu user={user} onLogout={onLogout} />
        </MainNav>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
        {children}
      </main>
    </div>
  );
}
