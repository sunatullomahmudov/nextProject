"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAccessToken, subscribeToSession } from "@/features/auth/session";
import { getRequestError } from "@/shared/api/workspaceApi";
import { acceptWorkspaceInvite, getInvitation } from "./api";

export function InvitationCard({ token, embedded = false }: { token: string; embedded?: boolean }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const accessToken = useSyncExternalStore(subscribeToSession, getAccessToken, () => undefined);
  const { data: invitation, isPending, error } = useQuery({
    queryKey: ["invitation", token],
    queryFn: ({ signal }) => getInvitation(token, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const accept = useMutation({
    mutationFn: acceptWorkspaceInvite,
    onSuccess: (slug) => {
      void queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      router.replace(`/workspaces/${encodeURIComponent(slug)}/projects`);
    },
  });
  const authQuery = `invite_token=${encodeURIComponent(token)}`;
  const Heading = embedded ? "h3" : "h1";

  return (
    <section className={embedded ? "rounded-lg border border-border bg-card p-4 text-card-foreground" : "w-full max-w-md rounded-xl border border-border bg-card p-6 text-card-foreground"}>
      {isPending && <p role="status">Loading invitation…</p>}
      {error && (
        <>
          <Heading className="page-title mb-4">Workspace invitation</Heading>
          <Alert severity="error">{getRequestError(error)}</Alert>
        </>
      )}
      {invitation && !error && (
        <>
          <span className="item-icon mb-4" aria-hidden="true">{invitation.workspace.name.charAt(0).toUpperCase()}</span>
          <Heading className="page-title break-words">Join {invitation.workspace.name}</Heading>
          <p className="mt-2 text-sm text-muted-foreground">
            {invitation.invited_by.display_name} invited you as <strong>{invitation.role}</strong>.
          </p>
          <div className="my-5 space-y-1 rounded-lg border border-border px-4 py-3 text-sm">
            <p className="break-words">Workspace: {invitation.workspace.name}</p>
            <p className="text-muted-foreground">
              Expires {new Date(invitation.expires_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </p>
          </div>
          {accept.error && <Alert severity="error" className="mb-4">{getRequestError(accept.error)}</Alert>}
          {accessToken && (
            <Button
              variant="contained"
              className="create-button w-full"
              disabled={accept.isPending || accept.isSuccess}
              onClick={() => accept.mutate(token)}
            >
              {accept.isPending ? "Accepting…" : "Accept invite"}
            </Button>
          )}
          {accessToken === null && (
            <div className="flex flex-wrap gap-3">
              <Button component={Link} href={`/login?${authQuery}`} variant="contained" className="create-button">
                Sign in
              </Button>
              <Button component={Link} href={`/register?${authQuery}`} color="inherit" className="normal-case">
                Create account
              </Button>
            </div>
          )}
          {accept.isError && accessToken && (
            <Link href={`/login?${authQuery}`} className="mt-3 inline-block text-sm text-orange-800 hover:underline">
              Sign in with another account
            </Link>
          )}
        </>
      )}
    </section>
  );
}

export default function AcceptInvitation({ token }: { token: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-muted/40 px-4 py-8">
      <InvitationCard token={token} />
    </main>
  );
}
