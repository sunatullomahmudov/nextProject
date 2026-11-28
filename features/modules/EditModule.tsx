"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, MenuItem, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { toProjectDate } from "@/features/projects/formatProjectDates";
import { api } from "@/shared/api/client";
import { getRequestError } from "@/shared/api/workspaceApi";
import { useModuleLeads } from "./hooks";
import { moduleStatuses, type Module, type ModuleForm } from "./types";

interface EditModuleProps {
  path: string;
  module?: Module;
  onClose: () => void;
}

export default function EditModule({ path, module, onClose }: EditModuleProps) {
  const queryClient = useQueryClient();
  const leads = useModuleLeads(path);
  const members = leads.data ?? [];
  const oldLead = module?.lead_id ?? "";
  const showOldLead = oldLead && !members.some((member) => member.user_id === oldLead);
  const { control, register, handleSubmit, getValues, formState: { errors } } = useForm<ModuleForm>({
    defaultValues: {
      name: module?.name ?? "",
      description: module?.description ?? "",
      status: module?.status ?? "backlog",
      lead_id: oldLead,
      start_date: module?.start_date?.slice(0, 10) ?? "",
      target_date: module?.target_date?.slice(0, 10) ?? "",
    },
  });

  const save = useMutation({
    mutationFn: async (values: ModuleForm) => {
      const body = {
        name: values.name,
        description: values.description,
        status: values.status,
        lead_id: values.lead_id || null,
        start_date: toProjectDate(values.start_date, module?.start_date, "00:00:00.000"),
        target_date: toProjectDate(values.target_date, module?.target_date, "23:59:59.999"),
      };

      if (module) {
        await api.patch(`${path}/modules/${encodeURIComponent(module.id)}`, {
          ...body,
          lead_id: values.lead_id === oldLead ? undefined : body.lead_id,
        });
      } else {
        await api.post(`${path}/modules/`, body);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["modules", path] });
      if (module) {
        await queryClient.invalidateQueries({ queryKey: ["module", path, module.id] });
      }
      onClose();
    },
  });

  const { ref: nameRef, ...nameField } = register("name", {
    required: "Enter a module name",
    maxLength: { value: 255, message: "Use 255 characters or less" },
    setValueAs: (value: string) => value.trim(),
  });
  const { ref: descriptionRef, ...descriptionField } = register("description", {
    maxLength: { value: 10000, message: "Use 10,000 characters or less" },
  });
  const { ref: startRef, ...startField } = register("start_date");
  const { ref: targetRef, ...targetField } = register("target_date", {
    validate: (target) => {
      const start = getValues("start_date");
      return !start || !target || target >= start || "Target date must be on or after the start date";
    },
  });

  return (
    <Dialog
      open
      onClose={save.isPending ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      className="work-dialog"
      aria-labelledby="module-form-title"
    >
      <DialogTitle id="module-form-title">{module ? "Edit module" : "Create module"}</DialogTitle>
      <DialogContent>
        <form className="form-box" onSubmit={handleSubmit((values) => save.mutate(values))}>
          <TextField
            {...nameField}
            inputRef={nameRef}
            size="small"
            label="Name"
            autoFocus
            error={!!errors.name}
            helperText={errors.name?.message}
          />
          <TextField
            {...descriptionField}
            inputRef={descriptionRef}
            size="small"
            label="Description"
            multiline
            minRows={2}
            error={!!errors.description}
            helperText={errors.description?.message}
          />
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <TextField {...field} select size="small" label="Status">
                  {Object.entries(moduleStatuses).map(([value, label]) => (
                    <MenuItem key={value} value={value}>{label}</MenuItem>
                  ))}
                </TextField>
              )}
            />
            <Controller
              control={control}
              name="lead_id"
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  size="small"
                  label="Lead"
                  slotProps={{ inputLabel: { shrink: true } }}
                  disabled={leads.isPending || !!leads.error}
                >
                  <MenuItem value="">No lead</MenuItem>
                  {showOldLead && <MenuItem value={oldLead} disabled>Unavailable lead</MenuItem>}
                  {members.map((member) => (
                    <MenuItem key={member.user_id} value={member.user_id}>
                      {member.user.display_name}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />
          </div>
          {leads.error && (
            <Alert severity="error" action={<Button onClick={() => leads.refetch()}>Retry</Button>}>
              {getRequestError(leads.error)}
            </Alert>
          )}
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <TextField
              {...startField}
              inputRef={startRef}
              size="small"
              label="Start date"
              type="date"
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              {...targetField}
              inputRef={targetRef}
              size="small"
              label="Target date"
              type="date"
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!errors.target_date}
              helperText={errors.target_date?.message}
            />
          </div>
          {save.error && <Alert severity="error">{getRequestError(save.error)}</Alert>}
          <div className="form-actions">
            <Button onClick={onClose} color="inherit" className="normal-case" disabled={save.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" className="create-button" disabled={save.isPending}>
              {module ? "Save changes" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
