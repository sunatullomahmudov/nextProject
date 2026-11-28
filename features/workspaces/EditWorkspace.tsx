"use client";

import { Alert, Button, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { getRequestError } from "@/shared/api/workspaceApi";
import { updateWorkspace } from "./settingsApi";
import type { WorkspaceDetails, WorkspaceForm } from "./types";

interface EditWorkspaceProps {
  workspace: WorkspaceDetails;
  canEdit: boolean;
}

export default function EditWorkspace({ workspace, canEdit }: EditWorkspaceProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<WorkspaceForm>({
    defaultValues: { name: workspace.name, slug: workspace.slug },
  });
  const save = useMutation({
    mutationFn: (values: WorkspaceForm) => updateWorkspace(workspace.slug, values),
    onSuccess: (updated) => {
      queryClient.setQueryData(["workspace", updated.slug], updated);
      void queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      reset({ name: updated.name, slug: updated.slug });
      if (updated.slug !== workspace.slug) {
        router.replace(`/workspaces/${encodeURIComponent(updated.slug)}/settings`);
      }
    },
  });
  const { ref: nameRef, ...nameField } = register("name", {
    required: "Enter the workspace name",
    maxLength: { value: 100, message: "Use 100 characters or less" },
    setValueAs: (value: string) => value.trim(),
  });
  const { ref: slugRef, ...slugField } = register("slug", {
    required: "Enter a slug",
    minLength: { value: 2, message: "Use at least 2 characters" },
    maxLength: { value: 50, message: "Use 50 characters or less" },
    pattern: { value: /^[a-z0-9-]+$/, message: "Use lowercase letters, numbers and hyphens" },
    setValueAs: (value: string) => value.trim(),
  });

  return (
    <section className="rounded-lg border border-border bg-card p-4 sm:p-5">
      <h2 className="mb-3 text-lg font-semibold">Profile</h2>
      <form className="form-box" onSubmit={handleSubmit((values) => {
        if (canEdit && isDirty && !save.isPending) save.mutate(values);
      })}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            {...nameField}
            inputRef={nameRef}
            label="Name"
            size="small"
            disabled={!canEdit || save.isPending}
            error={!!errors.name}
            helperText={errors.name?.message}
          />
          <TextField
            {...slugField}
            inputRef={slugRef}
            label="Slug"
            size="small"
            disabled={!canEdit || save.isPending}
            error={!!errors.slug}
            helperText={errors.slug?.message}
          />
        </div>
        {save.error && <Alert severity="error">{getRequestError(save.error)}</Alert>}
        {save.isSuccess && !isDirty && <Alert severity="success">Workspace updated.</Alert>}
        {canEdit && (
          <div className="form-actions">
            <Button type="submit" variant="contained" className="create-button" disabled={!isDirty || save.isPending}>
              {save.isPending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        )}
      </form>
    </section>
  );
}
