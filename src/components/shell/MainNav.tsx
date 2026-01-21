import React, { useState } from 'react'
import { Menu, X, Moon, Sun } from 'lucide-react'
import { cn } from '../../lib/utils'
import { Button } from '../../components/ui/button'

interface NavItem {
  label: string
  href: string
  isActive?: boolean
}

interface MainNavProps {
  items: NavItem[]
  onNavigate?: (href: string) => void
  onToggleTheme?: () => void
  isDarkMode?: boolean
  children?: React.ReactNode // For UserMenu
}

export function MainNav({ items, onNavigate, onToggleTheme, isDarkMode, children }: MainNavProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <nav className="border-b border-stone-200 dark:border-stone-800 bg-[#F7F6F3] dark:bg-[#1c1c1c] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-8">
            <button 
              onClick={() => onNavigate?.('/')}
              className="font-serif text-xl font-bold tracking-tight text-indigo-950 dark:text-indigo-100"
            >
              PNote
            </button>

            {/* Desktop Navigation */}
            <div className="hidden md:flex md:space-x-8">
              {items.map((item) => (
                <button
                  key={item.href}
                  onClick={() => onNavigate?.(item.href)}
                  className={cn(
                    "inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors duration-200 border-b-2",
                    item.isActive
                      ? "border-indigo-950 text-indigo-950 dark:border-indigo-100 dark:text-indigo-100"
                      : "border-transparent text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right Side Tools */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              className="text-stone-500 hover:text-stone-900 hover:bg-stone-200/50 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800/50 transition-colors"
            >
              {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              <span className="sr-only">Toggle theme</span>
            </Button>
            
            {/* User Menu */}
            {children}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden gap-4">
             <Button
              variant="ghost"
              size="icon"
              onClick={onToggleTheme}
              className="text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
            >
              {isDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>
            
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-stone-500 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-100 dark:hover:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
            >
              <span className="sr-only">Open main menu</span>
              {isMobileMenuOpen ? (
                <X className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#F7F6F3] dark:bg-[#1c1c1c] border-b border-stone-200 dark:border-stone-800">
          <div className="pt-2 pb-3 space-y-1 px-4">
            {items.map((item) => (
              <button
                key={item.href}
                onClick={() => {
                  onNavigate?.(item.href)
                  setIsMobileMenuOpen(false)
                }}
                className={cn(
                  "block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors",
                  item.isActive
                    ? "bg-stone-200 text-indigo-950 dark:bg-stone-800 dark:text-indigo-100"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-200"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="pt-4 pb-4 border-t border-stone-200 dark:border-stone-800 px-4 flex justify-between items-center">
             <div className="text-sm text-stone-500 dark:text-stone-400 font-medium">
                {/* User info is handled by UserMenu usually, but in mobile specific layout we might want to just show the user menu component which handles its own trigger */}
                {children}
             </div>
          </div>
        </div>
      )}
    </nav>
  )
}
