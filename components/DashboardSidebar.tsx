"use client";

import { useQuery } from "@tanstack/react-query";
import {
  BookOpen, Check, ChevronDown, CircleUserRound, FolderKanban, House,
  Inbox, Layers3, ListTodo, LogOut, PanelLeft, SlidersHorizontal, UsersRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useParams, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useGetMe, useLogout } from "@/features/auth/hooks";
import SettingsDialog from "@/features/profile/SettingDialog";
import { getWorkspaceSection, workspaceSectionHref, workspaceSections, type WorkspaceSection } from "@/features/workspaces/navigation";
import { getWorkspaces } from "@/shared/api/workspaceApi";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  active: boolean;
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "W";
}

export default function DashboardSidebar() {
  const [navOpen, setNavOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { workspaceSlug, projectId } = useParams<{ workspaceSlug?: string; projectId?: string }>();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const scope = searchParams.get("scope");
  const pickerSection = pathname === "/workspaces" ? getWorkspaceSection(searchParams.get("view")) : undefined;
  const { data: user, isLoading, isError } = useGetMe();
  const logout = useLogout();
  const { data: workspaces, isPending } = useQuery({
    queryKey: ["workspaces"],
    queryFn: ({ signal }) => getWorkspaces(signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const currentWorkspace = workspaces?.find((workspace) => workspace.slug === workspaceSlug);
  const workspaceName = currentWorkspace?.name ?? workspaceSlug;
  const workspacePath = workspaceSlug ? `/workspaces/${encodeURIComponent(workspaceSlug)}` : "";
  const projectsPath = `${workspacePath}/projects`;
  const boardPath = projectId ? `${projectsPath}/${encodeURIComponent(projectId)}/issues` : "";
  const onBoard = Boolean(boardPath && (pathname === boardPath || pathname.startsWith(`${boardPath}/`)));
  const onProjectPicker = Boolean(workspaceSlug && pathname === projectsPath);
  function workspaceItem(section: WorkspaceSection, icon: LucideIcon, active: boolean, projectHref?: string): NavItem {
    return {
      label: workspaceSections[section].label,
      icon,
      href: workspaceSlug
        ? projectHref || workspaceSectionHref(workspaceSlug, section)
        : `/workspaces?view=${section}`,
      active: workspaceSlug ? active : pickerSection === section,
    };
  }
  const items = [
    workspaceItem("overview", House, pathname === workspacePath),
    workspaceItem(
      "projects", FolderKanban,
      (onProjectPicker && scope !== "all" && scope !== "mine") || (pathname.startsWith(`${projectsPath}/`) && !onBoard),
    ),
    workspaceItem("issues", ListTodo, (onBoard && scope !== "mine") || (onProjectPicker && scope === "all"), boardPath),
    workspaceItem("my-issues", BookOpen, (onBoard || onProjectPicker) && scope === "mine", boardPath ? `${boardPath}?scope=mine` : undefined),
    workspaceItem("notifications", Inbox, pathname === `${workspacePath}/notifications`),
    workspaceItem("members", UsersRound, pathname === `${workspacePath}/members`),
    workspaceItem("settings", SlidersHorizontal, pathname === `${workspacePath}/settings`),
  ];

  function renderLink({ label, href, icon: Icon, active }: NavItem) {
    return (
      <li key={label}>
        <Link
          href={href}
          aria-current={active ? "page" : undefined}
          onClick={() => setNavOpen(false)}
          className="group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-300 transition-colors hover:bg-white/8 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 aria-[current=page]:bg-[#432d23] aria-[current=page]:text-orange-100"
        >
          {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-orange-400" />}
          <Icon aria-hidden="true" size={18} strokeWidth={1.65} className="shrink-0 text-stone-400 group-hover:text-stone-200 group-aria-[current=page]:text-orange-300" />
          {label}
        </Link>
      </li>
    );
  }

  return (
    <>
      <aside className="flex shrink-0 flex-col gap-3 border-b border-stone-800 bg-[#211d1a] p-3 text-stone-100 md:w-64 md:gap-4 md:border-r md:border-b-0 md:p-4">
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Switch workspace"
              className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#2d2621] p-2.5 text-left transition-colors hover:border-orange-300/35 focus-visible:outline-2 focus-visible:outline-orange-300"
            >
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#613825] text-sm font-semibold text-orange-100">
                {workspaceName ? initials(workspaceName) : <Layers3 size={19} strokeWidth={1.65} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-stone-400">Workspace</span>
                <span className="block truncate text-sm font-semibold">{workspaceName ?? "Choose workspace"}</span>
              </span>
              <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-stone-400" />
            </DropdownMenuTrigger>
            <DropdownMenuContent sideOffset={8}>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Your workspaces</DropdownMenuLabel>
                {isPending && <p role="status" className="px-2 py-1 text-xs text-muted-foreground">Loading…</p>}
                {workspaces?.map((workspace) => (
                  <DropdownMenuItem
                    key={workspace.id}
                    render={<Link href={workspaceSectionHref(workspace.slug, pickerSection ?? "overview")} />}
                    onClick={() => setNavOpen(false)}
                    className="cursor-pointer gap-2"
                  >
                    <span className="truncate">{workspace.name}</span>
                    {workspace.slug === workspaceSlug && <Check className="ml-auto" aria-label="Current workspace" />}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/workspaces" />} onClick={() => setNavOpen(false)} className="cursor-pointer">
                  <Layers3 aria-hidden="true" /> All workspaces
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
          <button
            type="button"
            aria-label={navOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={navOpen}
            aria-controls="dashboard-sidebar-navigation"
            onClick={() => setNavOpen((open) => !open)}
            className="grid size-10 shrink-0 place-items-center rounded-lg border border-white/10 text-stone-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-orange-300 md:hidden"
          >
            <PanelLeft size={19} aria-hidden="true" />
          </button>
        </div>

        <div
          id="dashboard-sidebar-navigation"
          className={`${navOpen ? "flex" : "hidden"} max-h-[55dvh] min-h-0 flex-1 flex-col gap-4 overflow-y-auto md:flex md:max-h-none`}
        >
          <nav aria-label="Dashboard" className="space-y-4">
            <ul className="space-y-0.5">
              {renderLink({ label: "All workspaces", href: "/workspaces", icon: Layers3, active: pathname === "/workspaces" && !pickerSection })}
            </ul>
            <div className="border-t border-white/10 pt-3">
              <p className="mb-1.5 px-3 text-xs font-medium text-stone-400">Workspace navigation</p>
              <ul className="space-y-0.5">{items.map(renderLink)}</ul>
            </div>
          </nav>

          <div className="mt-auto border-t border-white/10 pt-3">
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Open account menu"
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-orange-300"
              >
                <Avatar className="size-9 rounded-full">
                  <AvatarImage src={user?.avatar_url || undefined} />
                  <AvatarFallback className="bg-[#4a3429] text-xs text-orange-100">
                    {user?.display_name ? initials(user.display_name) : <CircleUserRound size={17} aria-hidden="true" />}
                  </AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-semibold">{user?.display_name || "Account"}</span>
                  <span className="truncate text-xs text-stone-400">{isLoading ? "Loading…" : isError ? "Could not load account" : user?.email}</span>
                </span>
                <ChevronDown size={15} aria-hidden="true" className="shrink-0 text-stone-400" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" sideOffset={8}>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>My account</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => setSettingsOpen(true)} className="cursor-pointer">
                    <SlidersHorizontal aria-hidden="true" /> Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => logout.mutate()} disabled={logout.isPending} variant="destructive" className="cursor-pointer">
                    <LogOut aria-hidden="true" /> {logout.isPending ? "Logging out…" : "Logout"}
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}
