"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert, Avatar, Button, LinearProgress } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import type { ProjectMember } from "@/features/members/projectApi";
import formatProjectDates from "@/features/projects/formatProjectDates";
import useProjectPermission from "@/features/projects/useProjectPermission";
import { api } from "@/shared/api/client";
import { getRequestError } from "@/shared/api/workspaceApi";
import EditModule from "./EditModule";
import { useModule, useModuleLeads } from "./hooks";
import { moduleStatuses, type Module } from "./types";

interface ModuleCardProps {
  path: string;
  module: Module;
  lead?: ProjectMember["user"];
}

function ModuleCard({ path, module, lead }: ModuleCardProps) {
  const { data, isPending } = useModule(path, module.project_id, module.id);
  const percentage = data?.progress.completion_percentage;

  return (
    <Link
      href={`${path}/modules/${encodeURIComponent(module.id)}`}
      className="block min-w-0 rounded-lg border border-border bg-card p-4 hover:border-orange-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="min-w-0 break-words font-semibold">{module.name}</h2>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
            {moduleStatuses[module.status]}
          </span>
          {lead && (
            <Avatar
              src={lead.avatar_url ?? undefined}
              alt={lead.display_name}
              title={lead.display_name}
              className="size-6 bg-orange-50 text-xs text-orange-800"
            >
              {lead.display_name.slice(0, 2).toUpperCase()}
            </Avatar>
          )}
        </div>
      </div>
      <p className="mb-3 mt-1 text-xs text-muted-foreground">
        {formatProjectDates(module.start_date, module.target_date)}
      </p>
      {percentage === undefined ? (
        <p className="text-xs text-muted-foreground">
          {isPending ? "Loading progress…" : "Progress unavailable"}
        </p>
      ) : (
        <>
          <LinearProgress
            aria-label={`${module.name} progress`}
            variant="determinate"
            value={percentage}
            sx={{
              height: 6,
              borderRadius: 3,
              backgroundColor: "var(--muted)",
              color: "#d9340b",
              "&::before": { display: "none" },
            }}
            color="inherit"
          />
          <p className="mt-1.5 text-xs text-muted-foreground">{percentage}%</p>
        </>
      )}
    </Link>
  );
}

export default function ModuleList({ slug, projectId }: { slug: string; projectId: string }) {
  const path = `/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(projectId)}`;
  const canEdit = useProjectPermission(slug);
  const { data: members = [] } = useModuleLeads(path);
  const [openCreate, setOpenCreate] = useState(false);
  const { data: modules = [], isPending, error, refetch } = useQuery({
    queryKey: ["modules", path],
    queryFn: async ({ signal }) => {
      const res = await api.get<Module[]>(`${path}/modules/`, { signal });
      return res.data;
    },
    retry: false,
    refetchOnWindowFocus: false,
  });

  return (
    <section className="work-page">
      <div className="page-header">
        <h1 className="page-title">Modules</h1>
        {canEdit && (
          <Button
            className="create-button"
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={() => setOpenCreate(true)}
          >
            Create module
          </Button>
        )}
      </div>
      {isPending && <p className="page-message" role="status">Loading modules…</p>}
      {error && (
        <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>
          {getRequestError(error)}
        </Alert>
      )}
      {!isPending && !error && modules.length === 0 && <p className="page-message">No modules yet.</p>}
      {modules.length > 0 && (
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => (
            <ModuleCard
              key={module.id}
              path={path}
              module={module}
              lead={members.find((member) => member.user_id === module.lead_id)?.user}
            />
          ))}
        </div>
      )}
      {canEdit && openCreate && <EditModule path={path} onClose={() => setOpenCreate(false)} />}
    </section>
  );
}
