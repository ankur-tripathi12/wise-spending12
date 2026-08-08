import type { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";
import { MobileNav } from "./mobile-nav";

export function AppShell({
  children,
  onAddTransaction,
}: {
  children: ReactNode;
  onAddTransaction?: (() => void) | undefined;
}) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onAddTransaction={onAddTransaction} />
        <main
          className="mx-auto w-full max-w-[1280px] flex-1 px-4 pt-6 sm:px-6 lg:px-8 lg:pb-12"
          style={{ paddingBottom: "calc(6rem + env(safe-area-inset-bottom))" }}
        >
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
