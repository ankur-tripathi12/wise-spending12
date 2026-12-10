import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/page-header";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/settings")({
  staticData: { sitemap: false },
  component: SettingsLayout,
});

const TABS = [
  { to: "/settings", label: "Profile" },
  { to: "/settings/categories", label: "Categories" },
  { to: "/settings/preferences", label: "Preferences" },
] as const;

function SettingsLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <>
      <PageHeader title="Settings" description="Your profile, categories and preferences." />
      <nav className="mb-6 flex gap-1 border-b border-border">
        {TABS.map((tab) => {
          const active = pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={cn(
                "-mb-px border-b-2 px-3 pb-2.5 text-sm transition-colors",
                active
                  ? "border-primary font-medium text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
      <Outlet />
    </>
  );
}
