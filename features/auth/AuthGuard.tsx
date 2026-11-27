"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken } from "./session";

function subscribeToSession(callback: () => void) {
    window.addEventListener("storage", callback);
    return () => window.removeEventListener("storage", callback);
}

export default function AuthGuard({ children }: { children: ReactNode }) {
    const router = useRouter();
    const token = useSyncExternalStore(subscribeToSession, getAccessToken, () => undefined);

    useEffect(() => {
        if (token !== undefined && !token) {
            router.replace("/login");
        }
    }, [router, token]);

    if (!token) {
        return null;
    }

    return <>{children}</>;
}
