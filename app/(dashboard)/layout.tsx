"use client";

import AuthGuard from "@/features/auth/AuthGuard";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, UserRound, LogOut } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getMe, logout } from "@/features/auth/auth";
import { clearTokens, getRefreshToken, getAccessToken } from "@/features/auth/session";

interface User {
  id: string;
  display_name: string;
  email: string;
  avatar_url: string | null;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (getAccessToken()) {
      getMe()
        .then((data) => setUser(data))
        .catch((error) => console.log(error));
    }
  }, []);

  const handleLogout = async () => {
    setIsLoading(true);

    try {
      const refreshToken = getRefreshToken();

      if (refreshToken) {
        await logout({ refresh_token: refreshToken });
      }
    } catch (error) {
      console.log(error);
    } finally {
      clearTokens();
      router.replace("/login");
    }
  };

  return (
    <AuthGuard>
      <div className="flex h-dvh flex-col sm:flex-row">
        <aside className="flex flex-col border-b border-current/15 p-4 sm:w-52 sm:shrink-0 sm:border-r sm:border-b-0">
          <nav aria-label="Dashboard" className="flex gap-4 sm:flex-col">
            <Link href="/workspaces">Workspaces</Link>
            <Link href="/profile">Profile</Link>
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
                  <span className="truncate text-xs text-stone-500">{user?.email || "Loading..."}</span>
                </span>

                <ChevronsUpDown size={16} className="shrink-0 text-stone-500" />
              </DropdownMenuTrigger>

              <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>My account</DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  <DropdownMenuItem render={<Link href="/profile" />} className="cursor-pointer"><UserRound size={16} /> Profile</DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem onClick={handleLogout} disabled={isLoading} className="cursor-pointer text-red-600"><LogOut size={16} /> {isLoading ? "Logging out..." : "Logout"}</DropdownMenuItem>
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
    </AuthGuard>
  );
}