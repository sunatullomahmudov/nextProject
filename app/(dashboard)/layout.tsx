"use client";

import AuthGuard from "@/features/auth/AuthGuard";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Bell, ChevronsUpDown, Settings, LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useGetMe, useLogout } from "@/features/auth/hooks";
import SettingsDialog from "@/features/profile/SettingDialog";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <DashboardContent>{children}</DashboardContent>
    </AuthGuard>
  );
}

function DashboardContent({ children }: { children: ReactNode }) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { workspaceSlug } = useParams<{ workspaceSlug?: string }>();
  const pathname = usePathname();
  const notificationsPath = workspaceSlug && `/workspaces/${encodeURIComponent(workspaceSlug)}/notifications`;
  const { data: user, isLoading, isError } = useGetMe();
  const logoutMutation = useLogout();

  return (
    <>
      <div className="flex h-dvh flex-col sm:flex-row">
        <aside className="flex flex-col border-b border-current/15 p-4 sm:w-52 sm:shrink-0 sm:border-r sm:border-b-0">
          <nav aria-label="Dashboard" className="flex gap-4 sm:flex-col">
            <Link href="/workspaces">Workspaces</Link>
            {notificationsPath && (
              <Link
                href={notificationsPath}
                aria-current={pathname === notificationsPath ? "page" : undefined}
                className="flex items-center gap-2 hover:underline aria-[current=page]:font-semibold sm:text-sm"
              >
                <Bell size={16} aria-hidden="true" />
                Notifications
              </Link>
            )}
          </nav>

          <div className="mt-auto border-t border-current/15 pt-4">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-current/15 p-2 text-left">
                <Avatar className="h-9 w-9 rounded-lg">
                  <AvatarImage src={user?.avatar_url || undefined} />
                  <AvatarFallback className="rounded-lg bg-orange-100 text-orange-600">{user?.display_name?.slice(0, 2).toUpperCase() || "U"}</AvatarFallback>
                </Avatar>

                <span className="flex flex-1 flex-col overflow-hidden">
                  <span className="truncate text-sm font-semibold">{user?.display_name || "User"}</span>
                  <span className="truncate text-xs text-stone-500">{isLoading ? "Loading..." : isError ? "Failed to load" : user?.email || ""}</span>
                </span>

                <ChevronsUpDown size={16} className="shrink-0 text-stone-500" />
              </DropdownMenuTrigger>

              <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>My account</DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  <DropdownMenuItem onClick={() => setSettingsOpen(true)} className="cursor-pointer"><Settings size={16} /> Settings</DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending} className="cursor-pointer text-red-600"><LogOut size={16} /> {logoutMutation.isPending ? "Logging out..." : "Logout"}</DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </aside>

        <div className="flex flex-1 flex-col overflow-hidden">
          <header className="border-b border-current/15 px-6 py-4 font-semibold">Dashboard</header>
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </div>
      </div>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}
