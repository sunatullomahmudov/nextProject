"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { addProject, getRequestError } from "@/shared/api/workspaceApi";
import type { ProjectForm } from "./types";

export default function AddProject({ slug, onClose }: { slug: string; onClose: () => void }) {
  const queryClient = useQueryClient();
  const { mutate, isPending, error } = useMutation({
    mutationFn: (values: ProjectForm) => addProject(slug, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["projects", slug] });
      onClose();
    },
  });
  const { register, handleSubmit, formState: { errors } } = useForm<ProjectForm>({
    defaultValues: { name: "", identifier: "", description: "" },
  });

  const { ref: nameRef, ...nameField } = register("name", {
    required: "Enter the project name",
    maxLength: { value: 100, message: "Use 100 characters or less" },
    setValueAs: (value: string) => value.trim(),
  });
  const { ref: identifierRef, ...identifierField } = register("identifier", {
    required: "Enter a project identifier",
    maxLength: { value: 10, message: "Use 10 characters or less" },
    pattern: { value: /^[A-Z0-9]+$/, message: "Use uppercase letters and numbers" },
    setValueAs: (value: string) => value.trim(),
  });
  const { ref: descriptionRef, ...descriptionField } = register("description", {
    maxLength: { value: 500, message: "Use 500 characters or less" },
  });

  return (
    <Dialog open onClose={isPending ? undefined : onClose} fullWidth maxWidth="xs" className="work-dialog" aria-labelledby="project-dialog-title">
      <DialogTitle id="project-dialog-title">New project</DialogTitle>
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
            {...identifierField}
            inputRef={identifierRef}
            label="Identifier"
            size="small"
            error={!!errors.identifier}
            helperText={errors.identifier?.message}
          />
          <TextField
            {...descriptionField}
            inputRef={descriptionRef}
            label="Description"
            size="small"
            multiline
            minRows={3}
            error={!!errors.description}
            helperText={errors.description?.message}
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
              {isPending ? "Creating…" : "Create project"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
