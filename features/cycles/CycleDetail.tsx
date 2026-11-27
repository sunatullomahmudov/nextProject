"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProject } from "@/features/projects/settingsApi";
import { getRequestError } from "@/shared/api/workspaceApi";
import { deleteCycle, getCycle, getProjectIssues } from "./api";
import AddCycleIssues from "./AddCycleIssues";
import CycleIssueList from "./CycleIssueList";
import CycleProgressBar from "./CycleProgressBar";
import EditCycle from "./EditCycle";
import formatCycleDates from "./formatCycleDates";
import useCyclePermission from "./useCyclePermission";

interface CycleDetailProps {
  slug: string;
  projectId: string;
  cycleId: string;
}

export default function CycleDetail({ slug, projectId, cycleId }: CycleDetailProps) {
  const path = `/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(projectId)}`;
  const router = useRouter();
  const queryClient = useQueryClient();
  const canEdit = useCyclePermission(slug);
  const [openEdit, setOpenEdit] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const { data: cycle, isPending, error, refetch } = useQuery({
    queryKey: ["cycle", path, cycleId],
    queryFn: ({ signal }) => getCycle(path, projectId, cycleId, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const issues = useQuery({
    queryKey: ["cycle-issues", path, cycleId],
    queryFn: ({ signal }) => getProjectIssues(path, cycleId, signal),
    enabled: !!cycle && !error,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const { data: project } = useQuery({
    queryKey: ["project", path],
    queryFn: ({ signal }) => getProject(path, signal),
    enabled: !!cycle && !error,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const remove = useMutation({
    mutationFn: () => deleteCycle(path, cycleId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cycles", path] });
      router.replace(`${path}/cycles`);
    },
  });
  const identifier = project ? `${project.identifier}-` : "#";

  function handleDelete() {
    if (cycle && window.confirm(`Delete "${cycle.name}"? Its issues will stay in the project.`)) remove.mutate();
  }

  return (
    <section className="work-page">
      <Link href={`${path}/cycles`} className="mb-4 inline-block text-sm text-muted-foreground hover:underline">Cycles</Link>
      {isPending && <p className="page-message" role="status">Loading cycle…</p>}
      {error && <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>{getRequestError(error)}</Alert>}
      {cycle && !error && (
        <div className="space-y-4">
          <div className="page-header">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="page-title break-words">{cycle.name}</h1>
                <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{cycle.status}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{formatCycleDates(cycle.start_date, cycle.end_date)}</p>
            </div>
            {canEdit && (
              <div className="flex flex-wrap items-center gap-2">
                <Button color="inherit" className="normal-case" disabled={remove.isPending || remove.isSuccess} onClick={() => setOpenEdit(true)}>Edit cycle</Button>
                <Button color="error" className="normal-case" disabled={remove.isPending || remove.isSuccess} onClick={handleDelete}>Delete cycle</Button>
                <Button className="create-button" variant="contained" disabled={issues.isPending || !!issues.error || remove.isPending || remove.isSuccess} onClick={() => setOpenAdd(true)}>Add issues</Button>
              </div>
            )}
          </div>
          {cycle.description && <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{cycle.description}</p>}
          {remove.error && <Alert severity="error">{getRequestError(remove.error)}</Alert>}
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Total", value: cycle.progress.total },
              { label: "Started", value: cycle.progress.started },
              { label: "Completed", value: cycle.progress.completed },
              { label: "Completion", value: `${cycle.progress.completion_percentage}%` },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-lg border border-border bg-card p-3">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-xl font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <CycleProgressBar progress={cycle.progress} />
          {issues.isPending && <p className="page-message" role="status">Loading issues…</p>}
          {issues.error && <Alert severity="error" action={<Button onClick={() => issues.refetch()}>Retry</Button>}>{getRequestError(issues.error)}</Alert>}
          {issues.data && !issues.error && (
            <CycleIssueList path={path} cycleId={cycleId} identifier={identifier} issues={issues.data} canEdit={canEdit && !remove.isPending && !remove.isSuccess} />
          )}
          {canEdit && openEdit && <EditCycle path={path} cycle={cycle} onClose={() => setOpenEdit(false)} />}
          {canEdit && openAdd && issues.data && <AddCycleIssues path={path} cycleId={cycleId} linkedIssues={issues.data} identifier={identifier} onClose={() => setOpenAdd(false)} />}
        </div>
      )}
    </section>
  );
}
