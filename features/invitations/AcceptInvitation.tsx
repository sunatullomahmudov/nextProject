"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAccessToken } from "@/features/auth/session";
import { getRequestError } from "@/shared/api/workspaceApi";
import { acceptInvitation, getInvitation } from "./api";

function subscribeToSession(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export default function AcceptInvitation({ token }: { token: string }) {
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
    mutationFn: ({ token }: { token: string; slug: string }) => acceptInvitation(token),
    onSuccess: (_, { slug }) => {
      void queryClient.invalidateQueries({ queryKey: ["workspaces"] });
      router.replace(`/workspaces/${encodeURIComponent(slug)}/projects`);
    },
  });
  const authQuery = `invite_token=${encodeURIComponent(token)}`;

  return (
    <main className="grid min-h-dvh place-items-center bg-muted/40 px-4 py-8">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 text-card-foreground">
        {isPending && <p role="status">Loading invitation…</p>}
        {error && (
          <>
            <h1 className="page-title mb-4">Workspace invitation</h1>
            <Alert severity="error">{getRequestError(error)}</Alert>
          </>
        )}
        {invitation && !error && (
          <>
            <span className="item-icon mb-4" aria-hidden="true">{invitation.workspace.name.charAt(0).toUpperCase()}</span>
            <h1 className="page-title break-words">Join {invitation.workspace.name}</h1>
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
                onClick={() => accept.mutate({ token, slug: invitation.workspace.slug })}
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
    </main>
  );
}
