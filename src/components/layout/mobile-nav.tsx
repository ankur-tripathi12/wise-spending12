import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { MOBILE_NAV, MORE_NAV, MORE_ICON, useIsActive } from "./nav-config";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { LogOut, User } from "lucide-react";

export function MobileNav() {
  const isActive = useIsActive();
  const [moreOpen, setMoreOpen] = useState(false);
  const { signOut } = useAuth();
  const moreActive = MORE_NAV.some((item) => isActive(item.to));
  const MoreIcon = MORE_ICON;

  return (
    <>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {MOBILE_NAV.map((item) => {
            const active = isActive(item.to);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={cn(
                    "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px]",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <item.icon className="size-[18px]" />
                  {item.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={cn(
                "flex min-h-14 w-full flex-col items-center justify-center gap-1 text-[11px]",
                moreActive ? "text-primary" : "text-muted-foreground",
              )}
            >
              <MoreIcon className="size-[18px]" />
              More
            </button>
          </li>
        </ul>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-xl">
          <SheetHeader className="text-left">
            <SheetTitle className="text-base">More</SheetTitle>
          </SheetHeader>
          <div className="mt-2 flex flex-col">
            {MORE_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMoreOpen(false)}
                className="flex items-center gap-3 border-b border-border py-3.5 text-sm"
              >
                <item.icon className="size-4 text-muted-foreground" />
                {item.label}
              </Link>
            ))}
            <Link
              to="/settings"
              onClick={() => setMoreOpen(false)}
              className="flex items-center gap-3 border-b border-border py-3.5 text-sm"
            >
              <User className="size-4 text-muted-foreground" />
              Profile
            </Link>
            <button
              type="button"
              onClick={() => {
                setMoreOpen(false);
                void signOut();
              }}
              className="flex items-center gap-3 py-3.5 text-left text-sm text-negative"
            >
              <LogOut className="size-4" />
              Sign out
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
