"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { getSessionId, subscribeToSession } from "@/features/auth/session";

export default function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  useEffect(() => {
    let sessionId = getSessionId();
    return subscribeToSession(() => {
      const nextSessionId = getSessionId();
      if (nextSessionId !== sessionId) {
        sessionId = nextSessionId;
        queryClient.clear();
      }
    });
  }, [queryClient]);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
