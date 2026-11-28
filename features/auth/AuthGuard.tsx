"use client";

import { Fragment, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getSessionId, subscribeToSession } from "./session";

export default function AuthGuard({ children }: { children: ReactNode }) {
    const router = useRouter();
    const session = useSyncExternalStore(subscribeToSession, getSessionId, () => undefined);

    useEffect(() => {
        if (session === null) {
            router.replace("/login");
        }
    }, [router, session]);

    if (!session) {
        return null;
    }

    return <Fragment key={session}>{children}</Fragment>;
}
