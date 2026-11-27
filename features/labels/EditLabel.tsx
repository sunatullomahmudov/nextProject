"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { getRequestError } from "@/shared/api/workspaceApi";
import { addLabel, updateLabel, type LabelForm, type ProjectLabel } from "./api";

interface EditLabelProps {
  path: string;
  label?: ProjectLabel;
  onClose: () => void;
}

export default function EditLabel({ path, label, onClose }: EditLabelProps) {
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState: { errors } } = useForm<LabelForm>({
    defaultValues: { name: label?.name ?? "", color: label?.color ?? "#6b7280" },
  });
  const save = useMutation({
    mutationFn: (values: LabelForm) => label ? updateLabel(path, label.id, values) : addLabel(path, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["project-labels", path] });
      onClose();
    },
  });
  const { ref: nameRef, ...nameField } = register("name", {
    required: "Enter a label name",
    maxLength: { value: 50, message: "Use 50 characters or less" },
    setValueAs: (value: string) => value.trim(),
  });
  const { ref: colorRef, ...colorField } = register("color", {
    required: "Enter a color",
    pattern: { value: /^#[0-9a-fA-F]{6}$/, message: "Use a hex color like #3B82F6" },
  });

  return (
    <Dialog open onClose={save.isPending ? undefined : onClose} fullWidth maxWidth="xs" className="work-dialog" aria-labelledby="edit-label-title">
      <DialogTitle id="edit-label-title">{label ? "Edit label" : "Add label"}</DialogTitle>
      <DialogContent>
        <form className="form-box" onSubmit={handleSubmit((values) => save.mutate(values))}>
          <TextField {...nameField} inputRef={nameRef} size="small" label="Name" autoFocus error={!!errors.name} helperText={errors.name?.message} />
          <TextField {...colorField} inputRef={colorRef} size="small" label="Color" error={!!errors.color} helperText={errors.color?.message} />
          {save.error && <Alert severity="error">{getRequestError(save.error)}</Alert>}
          <div className="form-actions">
            <Button onClick={onClose} color="inherit" className="normal-case" disabled={save.isPending}>Cancel</Button>
            <Button type="submit" variant="contained" className="create-button" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save label"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
