"use client";

import { Alert, Button, MenuItem, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import type { WorkspaceMember } from "@/features/members/api";
import { getRequestError } from "@/shared/api/workspaceApi";
import { updateProject, type ProjectDetails, type ProjectUpdate } from "./settingsApi";

interface EditProjectProps {
  path: string;
  slug: string;
  project: ProjectDetails;
  members: WorkspaceMember[];
  canEdit: boolean;
}

interface EditProjectForm {
  name: string;
  description: string;
  lead_id: string;
}

export default function EditProject({ path, slug, project, members, canEdit }: EditProjectProps) {
  const queryClient = useQueryClient();
  const { register, control, handleSubmit, reset, formState: { errors, isDirty } } = useForm<EditProjectForm>({
    defaultValues: { name: project.name, description: project.description ?? "", lead_id: project.lead_id ?? "" },
  });
  const save = useMutation({
    mutationFn: (values: ProjectUpdate) => updateProject(path, values),
    onSuccess: async (updated) => {
      void queryClient.invalidateQueries({ queryKey: ["projects", slug] });
      reset({ name: updated.name, description: updated.description ?? "", lead_id: updated.lead_id ?? "" });
      await queryClient.invalidateQueries({ queryKey: ["project", path] });
    },
  });
  const { ref: nameRef, ...nameField } = register("name", {
    required: "Enter the project name",
    maxLength: { value: 100, message: "Use 100 characters or less" },
    setValueAs: (value: string) => value.trim(),
  });
  const { ref: descriptionRef, ...descriptionField } = register("description", {
    maxLength: { value: 500, message: "Use 500 characters or less" },
  });
  const disabled = !canEdit || save.isPending;
  const leadIsUnavailable = !members.some((member) => member.user_id === project.lead_id);

  function onSubmit({ name, description, lead_id }: EditProjectForm) {
    if (disabled || !isDirty) return;

    const values: ProjectUpdate = { name, description: description || null };
    if (lead_id !== (project.lead_id ?? "")) {
      values.lead_id = lead_id || null;
    }
    save.mutate(values);
  }

  return (
    <section className="rounded-lg border border-border bg-card p-4">
      <h2 className="mb-2 font-semibold">Project details</h2>
      <form className="form-box" onSubmit={handleSubmit(onSubmit)}>
        <TextField {...nameField} inputRef={nameRef} size="small" label="Name" disabled={disabled} error={!!errors.name} helperText={errors.name?.message} />
        <TextField {...descriptionField} inputRef={descriptionRef} size="small" label="Description" disabled={disabled} multiline minRows={2} error={!!errors.description} helperText={errors.description?.message} />
        <Controller
          name="lead_id"
          control={control}
          render={({ field: { ref, ...field } }) => (
            <TextField {...field} inputRef={ref} size="small" label="Lead" select disabled={disabled}>
              <MenuItem value="">No lead</MenuItem>
              {project.lead_id && leadIsUnavailable && (
                <MenuItem value={project.lead_id} disabled>Unavailable member</MenuItem>
              )}
              {members.map((member) => <MenuItem key={member.user_id} value={member.user_id}>{member.user.display_name}</MenuItem>)}
            </TextField>
          )}
        />
        {save.error && <Alert severity="error">{getRequestError(save.error)}</Alert>}
        {save.isSuccess && !isDirty && <Alert severity="success">Project updated.</Alert>}
        {canEdit && (
          <div className="form-actions">
            <Button type="submit" variant="contained" className="create-button" disabled={disabled || !isDirty}>
              {save.isPending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        )}
      </form>
    </section>
  );
}
