"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, FolderKanban, Inbox, UsersRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getRequestError } from "@/shared/api/workspaceApi";
import { getWorkspace } from "./settingsApi";

const sections = [
  { path: "projects", label: "Projects", icon: FolderKanban },
  { path: "members", label: "Members", icon: UsersRound },
  { path: "notifications", label: "Notifications", icon: Inbox },
];

export default function WorkspaceOverview({ slug }: { slug: string }) {
  const workspacePath = `/workspaces/${encodeURIComponent(slug)}`;
  const workspace = useQuery({
    queryKey: ["workspace", slug],
    queryFn: ({ signal }) => getWorkspace(slug, signal),
    retry: false,
  });

  if (workspace.isPending) return <p role="status" className="page-message">Loading workspace…</p>;

  if (workspace.isError) {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-2">
        <p>{getRequestError(workspace.error)}</p>
        <Button variant="outline" onClick={() => void workspace.refetch()}>Retry</Button>
      </div>
    );
  }

  return (
    <section className="work-page space-y-5">
      <h1 className="page-title">{workspace.data.name}</h1>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sections.map(({ path, label, icon: Icon }) => (
          <Link key={path} href={`${workspacePath}/${path}`} className="workspace-card">
            <span className="item-icon"><Icon size={18} aria-hidden="true" /></span>
            <span className="flex-1 font-semibold">{label}</span>
            <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          </Link>
        ))}
      </div>
    </section>
  );
}
