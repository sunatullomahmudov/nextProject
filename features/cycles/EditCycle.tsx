"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { getRequestError } from "@/shared/api/workspaceApi";
import { addCycle, updateCycle, type Cycle, type CycleForm, type CycleValues } from "./api";

interface EditCycleProps {
  path: string;
  cycle?: Cycle;
  onClose: () => void;
}

function cycleDate(value: string, previous: string | null | undefined, time: string) {
  if (!value) return null;
  if (previous && value === previous.slice(0, 10)) return previous;
  return `${value}T${time}Z`;
}

export default function EditCycle({ path, cycle, onClose }: EditCycleProps) {
  const queryClient = useQueryClient();
  const startDate = cycle?.start_date?.slice(0, 10) ?? "";
  const endDate = cycle?.end_date?.slice(0, 10) ?? "";
  const { register, handleSubmit, getValues, formState: { errors } } = useForm<CycleForm>({
    defaultValues: { name: cycle?.name ?? "", description: cycle?.description ?? "", start_date: startDate, end_date: endDate },
  });
  const save = useMutation({
    mutationFn: (values: CycleValues) => cycle ? updateCycle(path, cycle.id, values) : addCycle(path, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cycles", path] });
      if (cycle) await queryClient.invalidateQueries({ queryKey: ["cycle", path, cycle.id] });
      onClose();
    },
  });
  const { ref: nameRef, ...nameField } = register("name", {
    required: "Enter a cycle name",
    maxLength: { value: 255, message: "Use 255 characters or less" },
    setValueAs: (value: string) => value.trim(),
  });
  const { ref: descriptionRef, ...descriptionField } = register("description", {
    maxLength: { value: 10000, message: "Use 10,000 characters or less" },
  });
  const { ref: startRef, ...startField } = register("start_date");
  const { ref: endRef, ...endField } = register("end_date", {
    validate: (value) => {
      const start = getValues("start_date");
      return !start || !value || value >= start || "End date must be on or after the start date";
    },
  });

  function onSubmit(values: CycleForm) {
    save.mutate({
      name: values.name,
      description: values.description,
      start_date: cycleDate(values.start_date, cycle?.start_date, "00:00:00.000"),
      end_date: cycleDate(values.end_date, cycle?.end_date, "23:59:59.999"),
    });
  }

  return (
    <Dialog open onClose={save.isPending ? undefined : onClose} fullWidth maxWidth="xs" className="work-dialog" aria-labelledby="cycle-form-title">
      <DialogTitle id="cycle-form-title">{cycle ? "Edit cycle" : "Create cycle"}</DialogTitle>
      <DialogContent>
        <form className="form-box" onSubmit={handleSubmit(onSubmit)}>
          <TextField {...nameField} inputRef={nameRef} size="small" label="Name" autoFocus error={!!errors.name} helperText={errors.name?.message} />
          <TextField {...descriptionField} inputRef={descriptionRef} size="small" label="Description" multiline minRows={2} error={!!errors.description} helperText={errors.description?.message} />
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <TextField {...startField} inputRef={startRef} size="small" label="Start date" type="date" slotProps={{ inputLabel: { shrink: true } }} />
            <TextField {...endField} inputRef={endRef} size="small" label="End date" type="date" slotProps={{ inputLabel: { shrink: true } }} error={!!errors.end_date} helperText={errors.end_date?.message} />
          </div>
          {save.error && <Alert severity="error">{getRequestError(save.error)}</Alert>}
          <div className="form-actions">
            <Button onClick={onClose} color="inherit" className="normal-case" disabled={save.isPending}>Cancel</Button>
            <Button type="submit" variant="contained" className="create-button" disabled={save.isPending}>
              {cycle ? "Save changes" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
