import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../components/ui/dropdown-menu";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../components/ui/avatar";
import { LogOut, Settings, User as UserIcon } from "lucide-react";

interface UserMenuProps {
  user?: {
    name: string;
    avatarUrl?: string;
    email?: string;
  };
  onLogout?: () => void;
}

export function UserMenu({ user, onLogout }: UserMenuProps) {
  if (!user) return null;

  // Get initials for avatar fallback
  const displayName = user.name || user.email || "User";
  const initials = displayName.split(/[\s@]/)[0].slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="outline-none">
        <Avatar className="h-8 w-8 cursor-pointer border border-stone-200 dark:border-stone-700 transition-opacity hover:opacity-80">
          <AvatarImage src={user.avatarUrl} alt={displayName} />
          <AvatarFallback className="bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300 font-medium text-xs">
            {initials}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-56 bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800"
      >
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none text-stone-900 dark:text-stone-100">
              {displayName}
            </p>
            <p className="text-xs leading-none text-stone-500 dark:text-stone-400">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-stone-100 dark:bg-stone-800" />
        <DropdownMenuItem className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 cursor-pointer">
          <UserIcon className="mr-2 h-4 w-4" />
          <span>Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-stone-100 dark:bg-stone-800" />
        <DropdownMenuItem
          onClick={onLogout}
          className="text-stone-700 dark:text-stone-300 focus:bg-stone-100 dark:focus:bg-stone-800 cursor-pointer"
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sign out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
