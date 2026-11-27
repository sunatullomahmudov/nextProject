"use client";

import { useState } from "react";
import { Alert, Button } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import type { WorkspaceMember } from "@/features/members/api";
import { getRequestError } from "@/shared/api/workspaceApi";
import { deleteWorkspace, leaveWorkspace } from "./settingsApi";
import TransferWorkspace from "./TransferWorkspace";
import type { WorkspaceDetails } from "./types";

interface WorkspaceDangerZoneProps {
  workspace: WorkspaceDetails;
  isOwner: boolean;
  members: WorkspaceMember[];
}

export default function WorkspaceDangerZone({ workspace, isOwner, members }: WorkspaceDangerZoneProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [openTransfer, setOpenTransfer] = useState(false);
  const action = useMutation({
    mutationFn: (kind: "leave" | "delete") => (
      kind === "delete" ? deleteWorkspace(workspace.slug) : leaveWorkspace(workspace.slug)
    ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      router.replace("/workspaces");
    },
  });

  return (
    <section className="rounded-lg border border-red-200 bg-card p-4 sm:p-5">
      <h2 className="mb-3 text-lg font-semibold text-red-700">Danger zone</h2>
      {action.error && <Alert severity="error" className="mb-3">{getRequestError(action.error)}</Alert>}
      <div className="flex flex-wrap gap-2">
        {isOwner ? (
          <>
            <Button variant="outlined" color="inherit" className="normal-case" disabled={members.length === 0 || action.isPending} onClick={() => setOpenTransfer(true)}>
              Transfer ownership
            </Button>
            <Button variant="outlined" color="error" className="normal-case" disabled={action.isPending || action.isSuccess} onClick={() => {
              if (window.confirm(`Permanently delete "${workspace.name}" and its projects?`)) action.mutate("delete");
            }}>
              Delete workspace
            </Button>
          </>
        ) : (
          <Button variant="outlined" color="error" className="normal-case" disabled={action.isPending || action.isSuccess} onClick={() => {
            if (window.confirm(`Leave "${workspace.name}"?`)) action.mutate("leave");
          }}>
            Leave workspace
          </Button>
        )}
      </div>
      {isOwner && openTransfer && <TransferWorkspace slug={workspace.slug} members={members} onClose={() => setOpenTransfer(false)} />}
    </section>
  );
}
