import Link from "next/link";
import type { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col sm:flex-row">
      <aside className="border-b border-current/15 p-4 sm:w-52 sm:shrink-0 sm:border-r sm:border-b-0">
        <nav aria-label="Dashboard" className="flex gap-4 sm:flex-col">
          <Link href="/workspaces" className="hover:underline">Workspaces</Link>
          <Link href="/profile" className="hover:underline">Profile</Link>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="border-b border-current/15 px-6 py-4 font-semibold">
          Dashboard
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
