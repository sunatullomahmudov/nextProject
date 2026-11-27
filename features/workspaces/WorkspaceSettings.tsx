"use client";

import Link from "next/link";
import { Alert, Button } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useGetMe } from "@/features/auth/hooks";
import { getMembers } from "@/features/members/api";
import { getRequestError } from "@/shared/api/workspaceApi";
import EditWorkspace from "./EditWorkspace";
import { getWorkspace } from "./settingsApi";
import WorkspaceDangerZone from "./WorkspaceDangerZone";

export default function WorkspaceSettings({ slug }: { slug: string }) {
  const path = `/workspaces/${encodeURIComponent(slug)}`;
  const { data: profile } = useGetMe();
  const { data: workspace, isPending, error, refetch } = useQuery({
    queryKey: ["workspace", slug],
    queryFn: ({ signal }) => getWorkspace(slug, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const members = useQuery({
    queryKey: ["workspace-members", slug],
    queryFn: ({ signal }) => getMembers(slug, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const role = members.data?.find((member) => member.user_id === profile?.id)?.role;
  const isOwner = !!profile && workspace?.owner_id === profile.id;
  const canEdit = isOwner || role === "admin";

  return (
    <section className="work-page">
      <nav aria-label="Workspace" className="mb-4 flex flex-wrap gap-4 text-sm text-muted-foreground">
        <Link href={`${path}/projects`} className="hover:underline">Projects</Link>
        <Link href={`${path}/members`} className="hover:underline">Members</Link>
      </nav>
      <h1 className="page-title mb-5">Workspace settings</h1>
      {isPending && <p className="page-message" role="status">Loading workspace…</p>}
      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>
          {getRequestError(error)}
        </Alert>
      )}
      {workspace && !error && (
        <div className="space-y-4">
          <EditWorkspace workspace={workspace} canEdit={canEdit} />
          {members.error && (
            <Alert severity="error" action={<Button color="inherit" onClick={() => members.refetch()}>Retry</Button>}>
              {getRequestError(members.error)}
            </Alert>
          )}
          {(isOwner || role) && (
            <WorkspaceDangerZone
              workspace={workspace}
              isOwner={isOwner}
              members={(members.data ?? []).filter((member) => member.user_id !== profile?.id)}
            />
          )}
        </div>
      )}
    </section>
  );
}
