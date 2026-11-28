"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert, Button } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { api } from "@/shared/api/client";
import { getRequestError } from "@/shared/api/workspaceApi";
import ProgressBar from "@/features/projects/ProgressBar";
import formatProjectDates from "@/features/projects/formatProjectDates";
import useProjectPermission from "@/features/projects/useProjectPermission";
import { useCycle } from "./hooks";
import type { Cycle } from "./types";
import EditCycle from "./EditCycle";

function CycleRow({ path, cycle }: { path: string; cycle: Cycle }) {
  const { data, isPending } = useCycle(path, cycle.project_id, cycle.id);
  const progress = data?.progress;

  return (
    <Link
      href={`${path}/cycles/${encodeURIComponent(cycle.id)}`}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 hover:border-orange-600 sm:grid-cols-[minmax(0,1fr)_86px_minmax(0,1fr)_minmax(0,1fr)_auto] sm:gap-3"
    >
      <span className="break-words font-semibold">{cycle.name}</span>
      <span className="justify-self-start rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{cycle.status}</span>
      <span className="col-span-2 text-xs text-muted-foreground sm:col-span-1">{formatProjectDates(cycle.start_date, cycle.end_date)}</span>
      {progress ? (
        <>
          <ProgressBar progress={progress} />
          <span className="text-right text-sm font-semibold">{progress.completion_percentage}%</span>
        </>
      ) : (
        <span className="col-span-2 text-xs text-muted-foreground">{isPending ? "Loading progress…" : "Progress unavailable"}</span>
      )}
    </Link>
  );
}

export default function CycleList({ slug, projectId }: { slug: string; projectId: string }) {
  const path = `/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(projectId)}`;
  const canEdit = useProjectPermission(slug);
  const [openCreate, setOpenCreate] = useState(false);
  const { data: cycles = [], isPending, error, refetch } = useQuery({
    queryKey: ["cycles", path],
    queryFn: async ({ signal }) => {
      const res = await api.get<Cycle[]>(`${path}/cycles/`, { signal });
      return res.data;
    },
    retry: false,
    refetchOnWindowFocus: false,
  });

  return (
    <section className="work-page">
      <div className="page-header">
        <h1 className="page-title">Cycles</h1>
        {canEdit && (
          <Button className="create-button" variant="contained" startIcon={<Plus size={16} />} onClick={() => setOpenCreate(true)}>
            Create cycle
          </Button>
        )}
      </div>
      {isPending && <p className="page-message" role="status">Loading cycles…</p>}
      {error && <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>{getRequestError(error)}</Alert>}
      {!isPending && !error && cycles.length === 0 && <p className="page-message">No cycles yet.</p>}
      {cycles.length > 0 && (
        <div className="space-y-2">
          {[...cycles].reverse().map((cycle) => <CycleRow key={cycle.id} path={path} cycle={cycle} />)}
          <p className="text-xs text-muted-foreground">Stacked bar: backlog · unstarted · started · completed · cancelled</p>
        </div>
      )}
      {canEdit && openCreate && <EditCycle path={path} onClose={() => setOpenCreate(false)} />}
    </section>
  );
}
