"use client";

import { useState, type DragEvent, type KeyboardEvent } from "react";
import { Alert, Button, IconButton, Switch } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GripVertical, Pencil, X } from "lucide-react";
import { getRequestError } from "@/shared/api/workspaceApi";
import { getProjectStates, updateState, type ProjectState, type StateForm } from "./api";
import DeleteState from "./DeleteState";
import EditState from "./EditState";

interface StateChange {
  id: string;
  values: Partial<StateForm>;
}

export default function ProjectStates({ path, canEdit }: { path: string; canEdit: boolean }) {
  const queryClient = useQueryClient();
  const queryKey = ["project-states", path];
  const [edit, setEdit] = useState<ProjectState | "new" | null>(null);
  const [remove, setRemove] = useState<ProjectState | null>(null);
  const { data: states = [], isPending, error, refetch } = useQuery({
    queryKey,
    queryFn: ({ signal }) => getProjectStates(path, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const save = useMutation({
    mutationFn: async (changes: StateChange[]) => {
      for (const change of changes) {
        await updateState(path, change.id, change.values);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  function moveState(id: string, targetIndex: number) {
    if (save.isPending || targetIndex < 0 || targetIndex >= states.length) return;

    const currentIndex = states.findIndex((state) => state.id === id);
    if (currentIndex < 0 || currentIndex === targetIndex) return;

    const ordered = [...states];
    const [movedState] = ordered.splice(currentIndex, 1);
    ordered.splice(targetIndex, 0, movedState);

    const changes: StateChange[] = [];
    ordered.forEach((state, order) => {
      if (state.order !== order) changes.push({ id: state.id, values: { order } });
    });
    save.mutate(changes);
  }

  function handleDrop(event: DragEvent<HTMLLIElement>, index: number) {
    event.preventDefault();
    const stateId = event.dataTransfer.getData("text/plain");
    moveState(stateId, index);
  }

  function handleArrowKey(event: KeyboardEvent, stateId: string, index: number) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveState(stateId, index - 1);
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveState(stateId, index + 1);
    }
  }

  function toggleDefault(state: ProjectState) {
    save.mutate([{ id: state.id, values: { is_default: !state.is_default } }]);
  }

  return (
    <section className="min-w-0 rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold">States</h2>
          {canEdit && <p className="text-xs text-muted-foreground">Drag to reorder · default toggle on right</p>}
        </div>
        {canEdit && <Button className="normal-case" disabled={isPending || !!error || save.isPending} onClick={() => setEdit("new")}>New state</Button>}
      </div>
      {isPending && <p className="page-message" role="status">Loading states…</p>}
      {error && <Alert severity="error" action={<Button onClick={() => refetch()}>Retry</Button>}>{getRequestError(error)}</Alert>}
      {save.error && <Alert severity="error">{getRequestError(save.error)}</Alert>}
      {!isPending && !error && states.length === 0 && <p className="page-message">No states yet.</p>}
      {states.length > 0 && (
        <ul className="divide-y divide-border">
          {states.map((state, index) => (
            <li
              key={state.id}
              className="flex min-w-0 flex-wrap items-center gap-2 py-2"
              onDragOver={canEdit ? (event) => event.preventDefault() : undefined}
              onDrop={canEdit ? (event) => handleDrop(event, index) : undefined}
            >
              {canEdit && (
                <IconButton
                  size="small"
                  draggable={!save.isPending}
                  disabled={save.isPending}
                  className="cursor-grab"
                  aria-label={`Reorder ${state.name} with arrow keys`}
                  onDragStart={(event) => event.dataTransfer.setData("text/plain", state.id)}
                  onKeyDown={(event) => handleArrowKey(event, state.id, index)}
                >
                  <GripVertical size={16} />
                </IconButton>
              )}
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: state.color }} aria-hidden="true" />
              <span className="min-w-16 flex-1 break-words text-sm font-medium">{state.name}</span>
              <span className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">{state.group}</span>
              {canEdit ? (
                <div className="flex items-center">
                  <Switch size="small" checked={state.is_default} disabled={save.isPending} slotProps={{ input: { "aria-label": `Default state ${state.name}` } }} onChange={() => toggleDefault(state)} />
                  <IconButton size="small" aria-label={`Edit state ${state.name}`} disabled={save.isPending} onClick={() => setEdit(state)}><Pencil size={15} /></IconButton>
                  <IconButton size="small" aria-label={`Delete state ${state.name}`} disabled={save.isPending} onClick={() => setRemove(state)}><X size={16} /></IconButton>
                </div>
              ) : state.is_default && <span className="text-xs text-muted-foreground">Default</span>}
            </li>
          ))}
        </ul>
      )}
      {canEdit && edit && <EditState path={path} state={edit === "new" ? undefined : edit} nextOrder={(states.at(-1)?.order ?? -1) + 1} onClose={() => setEdit(null)} />}
      {canEdit && remove && <DeleteState path={path} state={remove} alternatives={states.filter((state) => state.id !== remove.id)} onClose={() => setRemove(null)} />}
    </section>
  );
}
