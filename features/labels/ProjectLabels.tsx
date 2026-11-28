"use client";

import { useState } from "react";
import { Alert, Button, IconButton } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, X } from "lucide-react";
import { getRequestError } from "@/shared/api/workspaceApi";
import { deleteLabel, getProjectLabels, type ProjectLabel } from "./api";
import EditLabel from "./EditLabel";

export default function ProjectLabels({ path, canEdit }: { path: string; canEdit: boolean }) {
  const queryClient = useQueryClient();
  const queryKey = ["project-labels", path];
  const [edit, setEdit] = useState<ProjectLabel | "new" | null>(null);
  const { data: labels = [], isPending, error, refetch } = useQuery({
    queryKey,
    queryFn: ({ signal }) => getProjectLabels(path, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const remove = useMutation({
    mutationFn: (id: string) => deleteLabel(path, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  function handleRemove(label: ProjectLabel) {
    if (window.confirm(`Delete label "${label.name}"?`)) remove.mutate(label.id);
  }

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="font-semibold">Labels</h2>
        {canEdit && <Button className="normal-case" onClick={() => setEdit("new")} disabled={remove.isPending}>Add label</Button>}
      </div>
      {isPending && <p className="page-message" role="status">Loading labels…</p>}
      {error && <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>{getRequestError(error)}</Alert>}
      {remove.error && <Alert severity="error">{getRequestError(remove.error)}</Alert>}
      {!isPending && !error && labels.length === 0 && <p className="page-message">No labels yet.</p>}
      {labels.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {labels.map((label) => (
            <li key={label.id} className="flex max-w-full items-center gap-1.5 rounded-md border border-border px-2 py-1 text-xs">
              <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: label.color }} aria-hidden="true" />
              <span className="min-w-0 break-words">{label.name}</span>
              {canEdit && (
                <>
                  <IconButton size="small" aria-label={`Edit label ${label.name}`} disabled={remove.isPending} onClick={() => setEdit(label)}><Pencil size={13} /></IconButton>
                  <IconButton size="small" aria-label={`Delete label ${label.name}`} disabled={remove.isPending} onClick={() => handleRemove(label)}><X size={14} /></IconButton>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {canEdit && edit && <EditLabel path={path} label={edit === "new" ? undefined : edit} onClose={() => setEdit(null)} />}
    </section>
  );
}
