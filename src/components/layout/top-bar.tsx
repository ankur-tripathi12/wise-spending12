import { Link } from "@tanstack/react-router";
import { LogOut, Plus, Settings as SettingsIcon, User } from "lucide-react";
import { MonthSelector } from "@/components/controls/month-selector";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profile";
import { WelcomeGuide } from "./welcome-guide";

export function TopBar({ onAddTransaction }: { onAddTransaction?: (() => void) | undefined }) {
  const { user, signOut } = useAuth();
  const { data: profile } = useProfile();
  const name = profile?.name?.trim() || user?.email?.split("@")[0] || "Account";
  const initial = name.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-2 lg:hidden">
          <span className="flex size-6 items-center justify-center rounded-sm bg-primary text-[11px] font-semibold text-primary-foreground">
            S
          </span>
        </span>
        <MonthSelector />
      </div>

      <div className="flex items-center gap-2">
        <WelcomeGuide />
        {onAddTransaction ? (
          <Button size="sm" onClick={onAddTransaction} className="gap-1.5">
            <Plus className="size-4" />
            <span className="hidden sm:inline">Add transaction</span>
          </Button>
        ) : null}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Account menu"
              className="hidden size-8 items-center justify-center rounded-full border border-border bg-surface text-xs font-medium text-foreground transition-colors hover:bg-accent lg:flex"
            >
              {initial}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <p className="text-sm font-medium">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/settings" className="flex items-center gap-2">
                <User className="size-4" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings/preferences" className="flex items-center gap-2">
                <SettingsIcon className="size-4" /> Preferences
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => void signOut()} className="gap-2 text-negative">
              <LogOut className="size-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
