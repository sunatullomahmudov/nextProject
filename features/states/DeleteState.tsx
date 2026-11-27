"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, MenuItem, TextField } from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { getRequestError } from "@/shared/api/workspaceApi";
import { deleteState, type ProjectState } from "./api";

interface DeleteStateProps {
  path: string;
  state: ProjectState;
  alternatives: ProjectState[];
  onClose: () => void;
}

export default function DeleteState({ path, state, alternatives, onClose }: DeleteStateProps) {
  const queryClient = useQueryClient();
  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { transferId: "" },
  });
  const remove = useMutation({
    mutationFn: (transferId: string) => deleteState(path, state.id, transferId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["project-states", path] });
      onClose();
    },
  });

  return (
    <Dialog open onClose={remove.isPending ? undefined : onClose} fullWidth maxWidth="xs" className="work-dialog" aria-labelledby="delete-state-title">
      <DialogTitle id="delete-state-title">Delete “{state.name}”</DialogTitle>
      <DialogContent>
        <form className="form-box" onSubmit={handleSubmit(({ transferId }) => remove.mutate(transferId))}>
          {alternatives.length > 0 ? (
            <Controller
              name="transferId"
              control={control}
              rules={{ required: "Select a state" }}
              render={({ field: { ref, ...field } }) => (
                <TextField {...field} inputRef={ref} select label="Move issues to" size="small" error={!!errors.transferId} helperText={errors.transferId?.message}>
                  {alternatives.map((option) => <MenuItem key={option.id} value={option.id}>{option.name}</MenuItem>)}
                </TextField>
              )}
            />
          ) : (
            <p className="text-sm text-muted-foreground">If issues use this state, add another state before deleting it.</p>
          )}
          {remove.error && <Alert severity="error">{getRequestError(remove.error)}</Alert>}
          <div className="form-actions">
            <Button onClick={onClose} color="inherit" className="normal-case" disabled={remove.isPending}>Cancel</Button>
            <Button type="submit" variant="contained" color="error" className="normal-case" disabled={remove.isPending}>
              {remove.isPending ? "Deleting…" : "Delete state"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
