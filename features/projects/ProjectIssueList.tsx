"use client";

import Link from "next/link";
import { Alert, Avatar, IconButton } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { getProjectStates } from "@/features/states/api";
import { api } from "@/shared/api/client";
import { getRequestError } from "@/shared/api/workspaceApi";
import type { ProjectIssue } from "./useProjectIssues";

interface ProjectIssueListProps {
  path: string;
  group: "cycle" | "module";
  groupId: string;
  identifier: string;
  issues: ProjectIssue[];
  canEdit: boolean;
}

export default function ProjectIssueList({ path, group, groupId, identifier, issues, canEdit }: ProjectIssueListProps) {
  const queryClient = useQueryClient();
  const { data: states = [] } = useQuery({
    queryKey: ["project-states", path],
    queryFn: ({ signal }) => getProjectStates(path, signal),
    enabled: issues.length > 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const remove = useMutation({
    mutationFn: async (issueId: string) => {
      await api.delete(`${path}/${group}s/${encodeURIComponent(groupId)}/issues/${encodeURIComponent(issueId)}`);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: [group, path, groupId] }),
        queryClient.invalidateQueries({ queryKey: [`${group}-issues`, path, groupId] }),
      ]);
    },
  });

  function handleRemove(issue: ProjectIssue) {
    if (window.confirm(`Remove "${issue.title}" from this ${group}?`)) {
      remove.mutate(issue.id);
    }
  }

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <h2 className="mb-2 font-semibold">Issues</h2>
      {remove.error && <Alert severity="error" className="mb-2">{getRequestError(remove.error)}</Alert>}
      {issues.length === 0 && <p className="page-message">No issues in this {group}.</p>}
      {issues.length > 0 && (
        <ul className="divide-y divide-border">
          {issues.map((issue) => {
            const state = states.find((item) => item.id === issue.state_id);
            return (
              <li key={issue.id} className="flex flex-wrap items-center gap-3 py-2">
                <Link href={`${path}/issues/${encodeURIComponent(issue.id)}`} className="min-w-36 flex-1 break-words text-sm hover:underline">
                  <span className="mr-1 font-mono text-xs text-muted-foreground">{identifier}{issue.sequence_id}</span>{" "}
                  {issue.title}
                </Link>
                {state && (
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="size-2 rounded-full" style={{ backgroundColor: state.color }} aria-hidden="true" />
                    {state.name}
                  </span>
                )}
                <div className="flex flex-wrap gap-1">
                  {issue.assignees?.map(({ user_id, user }) => user_id && user && (
                    <Avatar key={user_id} src={user.avatar_url ?? undefined} title={user.display_name} className="size-6 bg-orange-50 text-xs text-orange-800">
                      {user.display_name.slice(0, 2).toUpperCase()}
                    </Avatar>
                  ))}
                </div>
                {canEdit && (
                  <IconButton aria-label={`Remove ${issue.title}`} size="small" disabled={remove.isPending} onClick={() => handleRemove(issue)}>
                    <X size={16} />
                  </IconButton>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
