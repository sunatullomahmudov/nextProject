"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AddProjectIssues from "@/features/projects/AddProjectIssues";
import ProjectIssueList from "@/features/projects/ProjectIssueList";
import ProgressBar from "@/features/projects/ProgressBar";
import formatProjectDates from "@/features/projects/formatProjectDates";
import { getProject } from "@/features/projects/settingsApi";
import useProjectIssues from "@/features/projects/useProjectIssues";
import useProjectPermission from "@/features/projects/useProjectPermission";
import { api } from "@/shared/api/client";
import { getRequestError } from "@/shared/api/workspaceApi";
import EditModule from "./EditModule";
import { useModule, useModuleLeads } from "./hooks";
import { moduleStatuses } from "./types";

interface ModuleDetailProps {
  slug: string;
  projectId: string;
  moduleId: string;
}

export default function ModuleDetail({ slug, projectId, moduleId }: ModuleDetailProps) {
  const path = `/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(projectId)}`;
  const router = useRouter();
  const queryClient = useQueryClient();
  const canEdit = useProjectPermission(slug);
  const [openEdit, setOpenEdit] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const { data: module, isPending, error, refetch } = useModule(path, projectId, moduleId);
  const issues = useProjectIssues(path, "module", moduleId, !!module && !error);
  const { data: members = [] } = useModuleLeads(path);
  const lead = members.find((member) => member.user_id === module?.lead_id);
  const { data: project } = useQuery({
    queryKey: ["project", path],
    queryFn: ({ signal }) => getProject(path, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const identifier = project ? `${project.identifier}-` : "#";

  const remove = useMutation({
    mutationFn: async () => {
      await api.delete(`${path}/modules/${encodeURIComponent(moduleId)}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["modules", path] });
      void queryClient.invalidateQueries({ queryKey: ["module", path, moduleId], refetchType: "none" });
      router.replace(`${path}/modules`);
    },
  });
  const busy = remove.isPending || remove.isSuccess;

  function handleDelete() {
    if (module && window.confirm(`Delete "${module.name}"? Its issues will stay in the project.`)) {
      remove.mutate();
    }
  }

  return (
    <section className="work-page">
      <Link href={`${path}/modules`} className="mb-4 inline-block text-sm text-muted-foreground hover:underline">
        Modules
      </Link>
      {isPending && <p className="page-message" role="status">Loading module…</p>}
      {error && (
        <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>
          {getRequestError(error)}
        </Alert>
      )}
      {module && !error && (
        <div className="space-y-4">
          <div className="page-header">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="page-title break-words">{module.name}</h1>
                <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                  {moduleStatuses[module.status]}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatProjectDates(module.start_date, module.target_date)}
              </p>
              {lead && <p className="mt-1 text-sm text-muted-foreground">Lead · {lead.user.display_name}</p>}
            </div>
            {canEdit && (
              <div className="flex flex-wrap items-center gap-2">
                <Button color="inherit" className="normal-case" disabled={busy} onClick={() => setOpenEdit(true)}>
                  Edit module
                </Button>
                <Button color="error" className="normal-case" disabled={busy} onClick={handleDelete}>
                  Delete module
                </Button>
                <Button
                  className="create-button"
                  variant="contained"
                  disabled={busy || issues.isPending || !!issues.error}
                  onClick={() => setOpenAdd(true)}
                >
                  Add issues
                </Button>
              </div>
            )}
          </div>
          {module.description && (
            <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
              {module.description}
            </p>
          )}
          {remove.error && <Alert severity="error">{getRequestError(remove.error)}</Alert>}
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="mb-2 flex items-center justify-between gap-2 text-sm">
              <h2 className="font-semibold">Progress</h2>
              <span>{module.progress.completion_percentage}%</span>
            </div>
            <ProgressBar progress={module.progress} />
          </div>
          {issues.isPending && <p className="page-message" role="status">Loading issues…</p>}
          {issues.error && (
            <Alert severity="error" action={<Button onClick={() => issues.refetch()}>Retry</Button>}>
              {getRequestError(issues.error)}
            </Alert>
          )}
          {issues.data && !issues.error && (
            <ProjectIssueList
              path={path}
              group="module"
              groupId={moduleId}
              identifier={identifier}
              issues={issues.data}
              canEdit={canEdit && !busy}
            />
          )}
          {canEdit && openEdit && <EditModule path={path} module={module} onClose={() => setOpenEdit(false)} />}
          {canEdit && openAdd && issues.data && (
            <AddProjectIssues
              path={path}
              group="module"
              groupId={moduleId}
              linkedIssues={issues.data}
              identifier={identifier}
              onClose={() => setOpenAdd(false)}
            />
          )}
        </div>
      )}
    </section>
  );
}
