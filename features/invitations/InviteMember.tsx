"use client";

import { Alert, Button, Dialog, DialogContent, DialogTitle, MenuItem, TextField } from "@mui/material";
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { memberRoles } from "@/features/members/api";
import { getRequestError } from "@/shared/api/workspaceApi";
import { inviteMember, type InviteForm } from "./api";
import InviteResult, { type CreatedInvitation } from "./InviteResult";

interface InviteMemberProps {
  slug: string;
  onClose: () => void;
  onInvited: (invitation: CreatedInvitation) => void;
}

export default function InviteMember({ slug, onClose, onInvited }: InviteMemberProps) {
  const { control, register, handleSubmit, formState: { errors } } = useForm<InviteForm>({
    defaultValues: { email: "", role: "member" },
  });
  const { mutate, data: invitation, isPending, error } = useMutation({
    mutationFn: async (values: InviteForm): Promise<CreatedInvitation> => {
      const token = await inviteMember(slug, values);
      const url = new URL(`/invites/${encodeURIComponent(token)}`, window.location.origin);
      return { token, url: url.toString() };
    },
    onSuccess: onInvited,
  });
  const { ref: emailRef, ...emailField } = register("email", {
    required: "Enter an email address",
    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" },
    setValueAs: (value: string) => value.trim(),
  });

  if (invitation) {
    return (
      <Dialog open onClose={onClose} fullWidth maxWidth="sm" className="work-dialog" aria-labelledby="invite-result-title">
        <DialogTitle id="invite-result-title">Invitation ready</DialogTitle>
        <DialogContent>
          <InviteResult {...invitation} />
          <div className="mt-4 flex justify-end">
            <Button type="button" onClick={onClose}>Done</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open onClose={isPending ? undefined : onClose} fullWidth maxWidth="xs" className="work-dialog" aria-labelledby="invite-member-title">
      <DialogTitle id="invite-member-title">Invite by email</DialogTitle>
      <DialogContent>
        <form className="form-box" noValidate onSubmit={handleSubmit((values) => mutate(values))}>
          <TextField
            {...emailField}
            inputRef={emailRef}
            label="Email"
            placeholder="name@company.com"
            type="email"
            size="small"
            autoFocus
            error={!!errors.email}
            helperText={errors.email?.message}
          />
          <Controller
            name="role"
            control={control}
            render={({ field: { ref, ...field } }) => (
              <TextField {...field} inputRef={ref} label="Role" size="small" select>
                {memberRoles.map((role) => <MenuItem key={role} value={role}>{role}</MenuItem>)}
              </TextField>
            )}
          />
          {error && <Alert severity="error">{getRequestError(error)}</Alert>}
          <div className="form-actions">
            <Button onClick={onClose} disabled={isPending} color="inherit" className="normal-case">Cancel</Button>
            <Button type="submit" variant="contained" disabled={isPending} className="create-button">
              {isPending ? "Sending…" : "Send invite"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
