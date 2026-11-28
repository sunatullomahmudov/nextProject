import { Suspense, type ReactNode } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import AuthGuard from "@/features/auth/AuthGuard";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex h-dvh flex-col md:flex-row">
        <Suspense fallback={<div aria-hidden="true" className="h-16 shrink-0 bg-[#211d1a] md:h-full md:w-64" />}>
          <DashboardSidebar />
        </Suspense>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="border-b bg-background px-4 py-4 text-sm font-semibold sm:px-6">
            Dashboard
          </header>
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}
