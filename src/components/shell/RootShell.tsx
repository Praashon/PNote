"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { ShellContext } from "@/components/shell/ShellContext";

export function RootShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user?: any;
}) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const isDark = localStorage.getItem("theme") === "dark";
    setIsDarkMode(isDark);
    if (isDark) document.documentElement.classList.add("dark");
  }, []);

  const toggleTheme = () => {
    const newDark = !isDarkMode;
    setIsDarkMode(newDark);
    if (newDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const toggleZenMode = () => {
    setIsZenMode((prev) => !prev);
  };

  const navigationItems = [
    {
      label: "Review",
      href: "/review",
      isActive: pathname === "/review" || pathname === "/",
    },
    { label: "Note", href: "/note", isActive: pathname === "/note" },
    { label: "Library", href: "/library", isActive: pathname === "/library" },
    { label: "Mirror", href: "/mirror", isActive: pathname === "/mirror" },
  ];

  return (
    <ShellContext.Provider value={{ isZenMode, toggleZenMode }}>
      <AppShell
        navigationItems={navigationItems}
        user={user}
        isDarkMode={isDarkMode}
        isZenMode={isZenMode}
        onToggleTheme={toggleTheme}
        onNavigate={(href) => router.push(href)}
        onLogout={() => signOut()}
      >
        {children}
      </AppShell>
    </ShellContext.Provider>
  );
}
