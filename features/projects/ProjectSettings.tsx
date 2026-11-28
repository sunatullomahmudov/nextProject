"use client";

import { Alert, Button } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useGetMe } from "@/features/auth/hooks";
import { getMembers } from "@/features/members/api";
import ProjectMembers from "@/features/members/ProjectMembers";
import ProjectLabels from "@/features/labels/ProjectLabels";
import ProjectStates from "@/features/states/ProjectStates";
import { getRequestError } from "@/shared/api/workspaceApi";
import EditProject from "./EditProject";
import { getProject, updateProject } from "./settingsApi";

export default function ProjectSettings({ slug, projectId }: { slug: string; projectId: string }) {
  const path = `/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(projectId)}`;
  const queryClient = useQueryClient();
  const { data: user } = useGetMe();
  const { data: project, isPending, error, refetch } = useQuery({
    queryKey: ["project", path],
    queryFn: ({ signal }) => getProject(path, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const membersQuery = useQuery({
    queryKey: ["workspace-members", slug],
    queryFn: ({ signal }) => getMembers(slug, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const members = membersQuery.data ?? [];
  const role = members.find((member) => member.user_id === user?.id)?.role;
  const canEdit = !membersQuery.error && (role === "owner" || role === "admin");
  const archive = useMutation({
    mutationFn: (archived: boolean) => updateProject(path, { is_archived: archived }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects", slug] });
      return queryClient.invalidateQueries({ queryKey: ["project", path] });
    },
  });

  function handleArchive() {
    if (!project) return;
    if (!project.is_archived && !window.confirm(`Archive "${project.name}"?`)) return;

    archive.mutate(!project.is_archived);
  }

  return (
    <section className="work-page">
      <div className="page-header">
        <h1 className="page-title">Project settings{project ? ` · ${project.identifier}` : ""}</h1>
        {project && !error && canEdit && (
          <Button
            variant="outlined"
            color="inherit"
            className="normal-case"
            disabled={archive.isPending}
            onClick={handleArchive}
          >
            {project.is_archived ? "Restore project" : "Archive project"}
          </Button>
        )}
      </div>
      {isPending && <p className="page-message" role="status">Loading project…</p>}
      {error && <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>{getRequestError(error)}</Alert>}
      {project && !error && (
        <div className="space-y-4">
          {archive.error && <Alert severity="error">{getRequestError(archive.error)}</Alert>}
          {project.is_archived && <Alert severity="info">This project is archived.</Alert>}
          {membersQuery.error && (
            <Alert severity="error" action={<Button onClick={() => membersQuery.refetch()}>Retry</Button>}>
              {getRequestError(membersQuery.error)}
            </Alert>
          )}
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
            <ProjectStates path={path} canEdit={canEdit} />
            <div className="min-w-0 space-y-4">
              <EditProject path={path} slug={slug} project={project} members={members} canEdit={canEdit} />
              <ProjectLabels path={path} canEdit={canEdit} />
            </div>
          </div>
          <ProjectMembers path={path} canEdit={canEdit} workspaceMembers={members} />
        </div>
      )}
    </section>
  );
}
