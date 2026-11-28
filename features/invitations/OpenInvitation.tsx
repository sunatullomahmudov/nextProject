"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { InvitationCard } from "./AcceptInvitation";

function readInviteToken(text: string) {
  const value = text.trim();
  if (!value.startsWith("/") && !/^https?:\/\//i.test(value)) {
    return /^[a-z0-9_+/-]+=*$/i.test(value) ? value : undefined;
  }

  try {
    const url = new URL(value, window.location.origin);
    const segment = /^\/invites\/([^/]+)\/?$/.exec(url.pathname)?.[1];
    if (segment) {
      const token = decodeURIComponent(segment);
      if (/^[a-z0-9_+/-]+=*$/i.test(token)) return token;
    }
  } catch {
    return undefined;
  }
}

export default function OpenInvitation() {
  const heading = useId();
  const errorId = useId();
  const [value, setValue] = useState("");
  const [token, setToken] = useState<string>();
  const [invalid, setInvalid] = useState(false);

  function openInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextToken = readInviteToken(value);
    setToken(nextToken);
    setInvalid(!nextToken);
  }

  return (
    <section aria-labelledby={heading} className="mb-5 space-y-3 rounded-lg border bg-card p-4">
      <h2 id={heading} className="font-semibold">Workspace invitation</h2>
      <form onSubmit={openInvite} className="flex flex-wrap items-end gap-2">
        <label className="grow space-y-1 text-sm">
          <span>Invite link or code</span>
          <input
            type="text"
            value={value}
            autoComplete="off"
            spellCheck={false}
            required
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? errorId : undefined}
            onChange={(event) => {
              setValue(event.target.value);
              setToken(undefined);
              setInvalid(false);
            }}
            className="block w-full rounded-md border bg-background px-3 py-2"
          />
        </label>
        <Button type="submit">Open invite</Button>
      </form>
      {invalid && <p id={errorId} role="alert" className="text-sm text-destructive">Enter a valid invite link or code.</p>}
      {token && <InvitationCard key={token} token={token} embedded />}
    </section>
  );
}
