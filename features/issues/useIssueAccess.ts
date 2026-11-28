"use client";

import { useQuery } from "@tanstack/react-query";
import { useGetMe } from "@/features/auth/hooks";
import { getMembers } from "@/features/members/api";
import type { Issue } from "./types";

export default function useIssueAccess(workspaceSlug: string) {
    const profile = useGetMe();
    const userId: string | undefined = profile.data?.id;
    const membership = useQuery({
        queryKey: ["workspace-members", workspaceSlug],
        queryFn: ({ signal }) => getMembers(workspaceSlug, signal),
        enabled: Boolean(userId),
        retry: false,
    });
    const member = membership.data?.find((item) => item.user_id === userId);
    const role = member?.role;
    const isAdmin = role === "owner" || role === "admin";
    const canWrite = isAdmin || role === "member";

    function canEdit(issue: Issue, confirmedAssignment = false) {
        return isAdmin || (role === "member" && (confirmedAssignment
            || (issue.assignees ?? []).some((item) => item.user_id === userId || item.user?.id === userId)));
    }

    return { userId, profile, membership, member, isAdmin, canWrite, canEdit };
}
