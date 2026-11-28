"use client";

import { Alert, Button } from "@mui/material";
import { Copy } from "lucide-react";
import { useState } from "react";

export interface CreatedInvitation {
  token: string;
  url: string;
}

export default function InviteResult({ token, url }: CreatedInvitation) {
  const [copyStatus, setCopyStatus] = useState<"code" | "link" | "error">();

  async function copyInvite(field: "code" | "link") {
    try {
      await navigator.clipboard.writeText(field === "code" ? token : url);
      setCopyStatus(field);
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <section aria-label="Invitation details" className="space-y-3">
      <Alert severity="success">Invitation created. Share the link with the invited person.</Alert>
      <label className="block text-sm font-medium">
        Invitation link
        <input
          value={url}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
          className="mt-1 block w-full rounded-md border bg-background px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-sm font-medium">
        Invitation code
        <input
          value={token}
          readOnly
          onFocus={(event) => event.currentTarget.select()}
          className="mt-1 block w-full rounded-md border bg-background px-3 py-2 font-mono text-sm"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outlined" startIcon={<Copy size={16} />} onClick={() => void copyInvite("link")}>
          Copy invite link
        </Button>
        <Button type="button" onClick={() => void copyInvite("code")}>Copy code</Button>
      </div>
      {copyStatus && (
        <p role="status" className="text-sm text-muted-foreground">
          {copyStatus === "error" ? "Select the text above to copy it manually." : copyStatus === "link" ? "Link copied." : "Code copied."}
        </p>
      )}
    </section>
  );
}
