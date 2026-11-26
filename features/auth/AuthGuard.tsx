"use client";

import { useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken } from "./session";

export default function AuthGuard({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [isAuth, setIsAuth] = useState(false);

    useEffect(() => {
        const token = getAccessToken();

        if (!token) {
            router.replace("/login");
        } else {
            setIsAuth(true);
        }
    }, [router]);

    if (!isAuth) {
        return null;
    }

    return <>{children}</>;
}