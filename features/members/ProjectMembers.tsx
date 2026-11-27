"use client";

import { useState } from "react";
import { Alert, Avatar, Button } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getRequestError } from "@/shared/api/workspaceApi";
import type { WorkspaceMember } from "./api";
import AddProjectMember from "./AddProjectMember";
import { getProjectMembers, removeProjectMember } from "./projectApi";

interface ProjectMembersProps {
  path: string;
  canEdit: boolean;
  workspaceMembers: WorkspaceMember[];
}

export default function ProjectMembers({ path, canEdit, workspaceMembers }: ProjectMembersProps) {
  const queryClient = useQueryClient();
  const queryKey = ["project-members", path];
  const [openAdd, setOpenAdd] = useState(false);
  const { data: members = [], isPending, error, refetch } = useQuery({
    queryKey,
    queryFn: ({ signal }) => getProjectMembers(path, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const available = workspaceMembers.filter((user) => !members.some((member) => member.user_id === user.user_id));
  const remove = useMutation({
    mutationFn: (userId: string) => removeProjectMember(path, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  function handleRemove(userId: string, name: string) {
    if (window.confirm(`Remove ${name} from this project?`)) {
      remove.mutate(userId);
    }
  }

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Project members</h2>
        {canEdit && (
          <Button className="normal-case" disabled={isPending || !!error || available.length === 0 || remove.isPending} onClick={() => setOpenAdd(true)}>
            Add member
          </Button>
        )}
      </div>
      {isPending && <p className="page-message" role="status">Loading project members…</p>}
      {error && <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>{getRequestError(error)}</Alert>}
      {remove.error && <Alert severity="error">{getRequestError(remove.error)}</Alert>}
      {!isPending && !error && members.length === 0 && <p className="page-message">No project members yet.</p>}
      {members.length > 0 && (
        <ul className="divide-y divide-border">
          {members.map(({ user_id, user, role }) => (
            <li key={user_id} className="flex flex-wrap items-center gap-3 py-2">
              <Avatar src={user.avatar_url ?? undefined} className="size-8 bg-orange-50 text-xs text-orange-800">{user.display_name.slice(0, 2).toUpperCase()}</Avatar>
              <span className="min-w-24 flex-1 break-words text-sm font-medium">{user.display_name}</span>
              <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{role}</span>
              {canEdit && (
                <Button size="small" color="error" className="normal-case" aria-label={`Remove ${user.display_name}`} disabled={remove.isPending} onClick={() => handleRemove(user_id, user.display_name)}>
                  Remove
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {canEdit && openAdd && <AddProjectMember path={path} members={available} onClose={() => setOpenAdd(false)} />}
    </section>
  );
}
