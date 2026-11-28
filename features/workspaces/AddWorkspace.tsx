"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { addWorkspace, getRequestError } from "@/shared/api/workspaceApi";
import type { WorkspaceForm } from "./types";

export default function AddWorkspace({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const { mutate, isPending, error } = useMutation({
    mutationFn: addWorkspace,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      onClose();
    },
  });
  const { register, handleSubmit, formState: { errors } } = useForm<WorkspaceForm>({
    defaultValues: { name: "", slug: "" },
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
    <Dialog open onClose={isPending ? undefined : onClose} fullWidth maxWidth="xs" className="work-dialog" aria-labelledby="workspace-dialog-title">
      <DialogTitle id="workspace-dialog-title">Create workspace</DialogTitle>
      <DialogContent>
        <form onSubmit={handleSubmit((values) => mutate(values))} className="form-box">
          <TextField
            {...nameField}
            inputRef={nameRef}
            label="Name"
            size="small"
            autoFocus
            error={!!errors.name}
            helperText={errors.name?.message}
          />
          <TextField
            {...slugField}
            inputRef={slugRef}
            label="Slug"
            size="small"
            error={!!errors.slug}
            helperText={errors.slug?.message}
          />
          {error && (
            <Alert severity="error">
              {getRequestError(error)}
            </Alert>
          )}

          <div className="form-actions">
            <Button onClick={onClose} disabled={isPending} color="inherit" className="normal-case">
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={isPending} className="create-button">
              {isPending ? "Creating…" : "Create workspace"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
