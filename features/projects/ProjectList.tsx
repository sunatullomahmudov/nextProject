"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert, Button } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronRight, Plus } from "lucide-react";
import { getProjects, getRequestError, getWorkspaces } from "@/shared/api/workspaceApi";
import AddProject from "./AddProject";

export default function ProjectList({ slug, issueScope }: { slug: string; issueScope?: "all" | "mine" }) {
  const { data: projects = [], isPending, error, refetch } = useQuery({
    queryKey: ["projects", slug],
    queryFn: ({ signal }) => getProjects(slug, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const { data: workspaces = [] } = useQuery({
    queryKey: ["workspaces"],
    queryFn: ({ signal }) => getWorkspaces(signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [openAdd, setOpenAdd] = useState(false);
  const workspace = workspaces.find((item) => item.slug === slug);

  return (
    <section className="work-page">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link href="/workspaces" className="hover:underline">Workspaces</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="break-all">{workspace?.name ?? slug}</span>
        <Link href={`/workspaces/${encodeURIComponent(slug)}/members`} className="ml-auto hover:underline">
          Members
        </Link>
        <Link href={`/workspaces/${encodeURIComponent(slug)}/settings`} className="hover:underline">
          Settings
        </Link>
      </nav>

      <div className="page-header">
        <div>
          <h1 className="page-title">Projects</h1>
          {issueScope && (
            <p className="mt-1 text-sm text-muted-foreground">
              Select a project to view {issueScope === "mine" ? "your issues" : "its issues"}.
            </p>
          )}
        </div>
        <Button onClick={() => setOpenAdd(true)} startIcon={<Plus size={16} />} variant="contained" className="create-button">
          New project
        </Button>
      </div>

      {isPending && <p className="page-message" role="status">Loading projects…</p>}
      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>
          {getRequestError(error)}
        </Alert>
      )}
      {!isPending && !error && projects.length === 0 && (
        <p className="page-message">No projects yet.</p>
      )}

      <div className="projects-grid">
        {projects.map((project) => (
          <Link
            key={project.id}
            href={`/workspaces/${encodeURIComponent(slug)}/projects/${encodeURIComponent(project.id)}/issues${issueScope === "mine" ? "?scope=mine" : ""}`}
            className="project-card"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-md bg-orange-50 px-2 py-1 font-mono text-xs font-medium text-orange-800">
                {project.identifier}
              </span>
              <ArrowRight size={16} className="text-muted-foreground" aria-hidden="true" />
            </div>
            <h2 className="mt-3 break-words font-semibold">{project.name}</h2>
            {project.description && <p className="mt-1 break-words text-sm text-muted-foreground">{project.description}</p>}
            {project.is_archived && <p className="mt-3 text-xs text-muted-foreground">Archived</p>}
          </Link>
        ))}
      </div>

      {openAdd && <AddProject slug={slug} onClose={() => setOpenAdd(false)} />}
    </section>
  );
}
