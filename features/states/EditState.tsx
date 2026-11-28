"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, FormControlLabel, MenuItem, Switch, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { getRequestError } from "@/shared/api/workspaceApi";
import { addState, stateGroups, updateState, type ProjectState, type StateForm } from "./api";

interface EditStateProps {
  path: string;
  state?: ProjectState;
  nextOrder: number;
  onClose: () => void;
}

export default function EditState({ path, state, nextOrder, onClose }: EditStateProps) {
  const queryClient = useQueryClient();
  const { register, control, handleSubmit, formState: { errors } } = useForm<StateForm>({
    defaultValues: {
      name: state?.name ?? "",
      color: state?.color ?? "#6b7280",
      group: state?.group ?? "unstarted",
      order: state?.order ?? nextOrder,
      is_default: state?.is_default ?? false,
    },
  });
  const save = useMutation({
    mutationFn: (values: StateForm) => state ? updateState(path, state.id, values) : addState(path, values),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["project-states", path] });
      onClose();
    },
  });
  const { ref: nameRef, ...nameField } = register("name", {
    required: "Enter a state name",
    maxLength: { value: 50, message: "Use 50 characters or less" },
    setValueAs: (value: string) => value.trim(),
  });
  const { ref: colorRef, ...colorField } = register("color", {
    required: "Enter a color",
    pattern: { value: /^#[0-9a-fA-F]{6}$/, message: "Use a hex color like #3B82F6" },
  });

  return (
    <Dialog open onClose={save.isPending ? undefined : onClose} fullWidth maxWidth="xs" className="work-dialog" aria-labelledby="edit-state-title">
      <DialogTitle id="edit-state-title">{state ? "Edit state" : "New state"}</DialogTitle>
      <DialogContent>
        <form className="form-box" onSubmit={handleSubmit((values) => save.mutate(values))}>
          <TextField {...nameField} inputRef={nameRef} size="small" label="Name" autoFocus error={!!errors.name} helperText={errors.name?.message} />
          <TextField {...colorField} inputRef={colorRef} size="small" label="Color" error={!!errors.color} helperText={errors.color?.message} />
          <Controller
            name="group"
            control={control}
            render={({ field: { ref, ...field } }) => (
              <TextField {...field} inputRef={ref} size="small" label="Group" select>
                {stateGroups.map((group) => <MenuItem key={group} value={group}>{group}</MenuItem>)}
              </TextField>
            )}
          />
          <Controller name="is_default" control={control} render={({ field }) => (
            <FormControlLabel label="Default state" control={<Switch checked={field.value} onChange={(_, checked) => field.onChange(checked)} />} />
          )} />
          {save.error && <Alert severity="error">{getRequestError(save.error)}</Alert>}
          <div className="form-actions">
            <Button onClick={onClose} color="inherit" className="normal-case" disabled={save.isPending}>Cancel</Button>
            <Button type="submit" variant="contained" className="create-button" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save state"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
