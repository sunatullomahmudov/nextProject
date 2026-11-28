"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert, Button } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Plus } from "lucide-react";
import OpenInvitation from "@/features/invitations/OpenInvitation";
import { getRequestError, getWorkspaces } from "@/shared/api/workspaceApi";
import AddWorkspace from "./AddWorkspace";
import { workspaceSectionHref, workspaceSections, type WorkspaceSection } from "./navigation";

export default function WorkspaceList({ section }: { section?: WorkspaceSection }) {
  const { data: workspaces = [], isPending, error, refetch } = useQuery({
    queryKey: ["workspaces"],
    queryFn: ({ signal }) => getWorkspaces(signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [openAdd, setOpenAdd] = useState(false);

  return (
    <section className="work-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">{section ? workspaceSections[section].label : "Workspaces"}</h1>
          {section && <p className="mt-1 text-sm text-muted-foreground">
            {section === "notifications" ? "Choose a workspace to view its notifications." : "Choose a workspace to continue."}
          </p>}
        </div>
        <Button onClick={() => setOpenAdd(true)} startIcon={<Plus size={16} />} variant="contained" className="create-button">
          Create workspace
        </Button>
      </div>

      {section === "notifications" && <OpenInvitation />}
      {isPending && <p className="page-message" role="status">Loading workspaces…</p>}
      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>
          {getRequestError(error)}
        </Alert>
      )}
      {!isPending && !error && workspaces.length === 0 && (
        <p className="page-message">{section ? "Create a workspace or accept an invitation to continue." : "No workspaces yet."}</p>
      )}

      <div className="workspaces-grid">
        {workspaces.map((workspace) => (
          <Link
            key={workspace.id}
            href={workspaceSectionHref(workspace.slug, section ?? "projects")}
            className="workspace-card"
          >
            <span className="item-icon" aria-hidden="true">{workspace.name.charAt(0).toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <h2 className="break-words font-semibold">{workspace.name}</h2>
              <p className="break-words text-xs text-muted-foreground">{workspace.slug}</p>
            </div>
            <ArrowRight size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        ))}
      </div>

      {openAdd && <AddWorkspace onClose={() => setOpenAdd(false)} />}
    </section>
  );
}
