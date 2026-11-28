"use client";

import { useState } from "react";
import Link from "next/link";
import { Alert, Button } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MailPlus } from "lucide-react";
import { useGetMe } from "@/features/auth/hooks";
import InviteMember from "@/features/invitations/InviteMember";
import InviteResult, { type CreatedInvitation } from "@/features/invitations/InviteResult";
import { getRequestError } from "@/shared/api/workspaceApi";
import { changeMemberRole, getMembers, removeMember, type MemberRole } from "./api";
import MemberRow from "./MemberRow";

export default function MemberList({ slug }: { slug: string }) {
  const queryClient = useQueryClient();
  const queryKey = ["workspace-members", slug];
  const { data: user } = useGetMe();
  const [openInvite, setOpenInvite] = useState(false);
  const [invite, setInvite] = useState<CreatedInvitation>();
  const { data: members = [], isPending, error, refetch } = useQuery({
    queryKey,
    queryFn: ({ signal }) => getMembers(slug, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const role = members.find((member) => member.user_id === user?.id)?.role;
  const canManage = role === "owner" || role === "admin";
  const changeRole = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: MemberRole }) => changeMemberRole(slug, userId, role),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });
  const remove = useMutation({
    mutationFn: (userId: string) => removeMember(slug, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });
  const actionError = changeRole.error || remove.error;
  const saving = changeRole.isPending || remove.isPending;

  return (
    <section className="work-page">
      <nav aria-label="Workspace" className="mb-4">
        <Link href={`/workspaces/${encodeURIComponent(slug)}/projects`} className="text-sm text-muted-foreground hover:underline">
          Projects
        </Link>
      </nav>
      <div className="page-header">
        <h1 className="page-title">Members</h1>
        {canManage && (
          <Button variant="contained" className="create-button" startIcon={<MailPlus size={16} />} onClick={() => setOpenInvite(true)}>
            Invite by email
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {canManage && invite && !openInvite && (
          <div className="rounded-lg border bg-card p-4">
            <InviteResult key={invite.token} {...invite} />
          </div>
        )}
        {actionError && <Alert severity="error">{getRequestError(actionError)}</Alert>}
        {isPending && <p className="page-message" role="status">Loading members…</p>}
        {error && (
          <Alert severity="error" action={<Button color="inherit" onClick={() => refetch()}>Retry</Button>}>
            {getRequestError(error)}
          </Alert>
        )}
        {!isPending && !error && members.length === 0 && <p className="page-message">No members yet.</p>}
        {members.length > 0 && (
          <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {members.map((member) => (
              <MemberRow
                key={member.user_id}
                member={member}
                canManage={canManage && member.role !== "owner" && member.user_id !== user?.id}
                disabled={saving}
                onChangeRole={(role) => {
                  remove.reset();
                  changeRole.mutate({ userId: member.user_id, role });
                }}
                onRemove={() => {
                  if (window.confirm(`Remove ${member.user.display_name} from this workspace?`)) {
                    changeRole.reset();
                    remove.mutate(member.user_id);
                  }
                }}
              />
            ))}
          </ul>
        )}
      </div>

      {canManage && openInvite && (
        <InviteMember slug={slug} onClose={() => setOpenInvite(false)} onInvited={setInvite} />
      )}
    </section>
  );
}
