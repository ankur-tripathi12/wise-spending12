import { Link } from "@tanstack/react-router";
import { PRIMARY_NAV, SECONDARY_NAV, useIsActive } from "./nav-config";
import { cn } from "@/lib/utils";

function NavLink({
  to,
  label,
  icon: Icon,
  active,
}: {
  to: string;
  label: string;
  icon: (typeof PRIMARY_NAV)[number]["icon"];
  active: boolean;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
        active
          ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
      )}
    >
      <Icon className={cn("size-4", active && "text-primary")} />
      {label}
    </Link>
  );
}

export function Sidebar() {
  const isActive = useIsActive();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      <div className="flex h-14 items-center gap-2 px-5">
        <span className="flex size-6 items-center justify-center rounded-sm bg-primary text-[11px] font-semibold text-primary-foreground">
          S
        </span>
        <span className="text-sm font-semibold tracking-tight">SpendWise</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 pt-2">
        {PRIMARY_NAV.map((item) => (
          <NavLink key={item.to} {...item} active={isActive(item.to)} />
        ))}

        <div className="my-3 border-t border-sidebar-border" />

        {SECONDARY_NAV.map((item) => (
          <NavLink key={item.to} {...item} active={isActive(item.to)} />
        ))}
      </nav>
    </aside>
  );
}
