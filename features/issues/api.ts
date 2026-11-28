"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import type {
    AttachmentUpload, Issue, IssueActivityPage, IssueFilters,
    IssuePriority, IssueRelationType, IssuesPage,
} from "./types";

type IssuesData = InfiniteData<IssuesPage>;
type IssueSection = "comments" | "relations" | "attachments";
type MetadataFilter = "assignee" | "label";
type IssueRequestFilters = Omit<IssueFilters, MetadataFilter> & {
    assignee?: string | string[];
    label?: string | string[];
    limit?: number;
};

const arrayFilters = new Set(["state", "priority", "assignee", "label"]);

export function issueEndpoint(workspaceSlug: string, projectId: string, issueId: string) {
    return `/workspaces/${encodeURIComponent(workspaceSlug)}/projects/${encodeURIComponent(projectId)}/issues/${encodeURIComponent(issueId)}`;
}

export function useIssueSection<T>(path: string, section: IssueSection) {
    return useQuery({
        queryKey: ["issue-section", path, section],
        queryFn: async ({ signal }) => (await api.get<T>(`${path}/${section}/`, { signal })).data,
    });
}

export function useIssueActivity(path: string) {
    return useQuery({
        queryKey: ["issue-section", path, "activity", 6],
        queryFn: async ({ signal }) =>
            (await api.get<IssueActivityPage>(`${path}/activity/`, { params: { limit: 6 }, signal })).data,
    });
}

export function useIssueMetadata(
    workspaceSlug: string, projectId: string, issueId: string,
) {
    const queryClient = useQueryClient();
    const path = issueEndpoint(workspaceSlug, projectId, issueId);
    const queryKey = ["issue", workspaceSlug, projectId, issueId];
    return useMutation({
        mutationFn: async ({ kind, id, remove }: {
            kind: "assignees" | "labels"; id: string; remove?: boolean;
        }) => {
            const route = `${path}/${kind}`;
            const response = remove
                ? await api.delete<Issue>(`${route}/${encodeURIComponent(id)}`)
                : await api.post<Issue>(route, kind === "assignees" ? { user_id: id } : { label_id: id });
            return response.data;
        },
        onSuccess: async (issue, { kind }) => {
            await queryClient.cancelQueries({ queryKey, exact: true });
            queryClient.setQueryData(queryKey, issue);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["issues", workspaceSlug, projectId] }),
                queryClient.invalidateQueries({ queryKey: ["assigned-issue-ids", workspaceSlug, projectId] }),
                queryClient.invalidateQueries({ queryKey: ["issue-section", path, "activity"] }),
                queryClient.invalidateQueries({
                    queryKey: ["issue-section", path, "metadata", kind === "assignees" ? "assignee" : "label"],
                }),
            ]);
        },
    });
}

export function useIssueCommentMutation(path: string) {
    const queryClient = useQueryClient();
    const route = `${path}/comments`;
    return useMutation({
        mutationFn: async (input:
            | { kind: "add"; body: string; parentId?: string }
            | { kind: "edit"; id: string; body: string }
            | { kind: "remove"; id: string },
        ) => {
            if (input.kind === "add") {
                await api.post(`${route}/`, { body: input.body, parent_comment_id: input.parentId });
            } else if (input.kind === "edit") {
                await api.patch(`${route}/${encodeURIComponent(input.id)}`, { body: input.body });
            } else {
                await api.delete(`${route}/${encodeURIComponent(input.id)}`);
            }
        },
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({ queryKey: ["issue-section", path, "comments"] }),
            queryClient.invalidateQueries({ queryKey: ["issue-section", path, "activity"] }),
        ]),
    });
}

export function useIssueRelationMutation(path: string, workspaceSlug: string) {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (input: { issueId: string; type: IssueRelationType } | { removeId: string }) => {
            if ("removeId" in input) {
                await api.delete(`${path}/relations/${encodeURIComponent(input.removeId)}`);
            } else {
                await api.post(`${path}/relations/`, {
                    related_issue_id: input.issueId, relation_type: input.type,
                });
            }
        },
        onSuccess: () => queryClient.invalidateQueries({
            queryKey: ["issue-section"],
            predicate: ({ queryKey }) => typeof queryKey[1] === "string"
                && queryKey[1].startsWith(`/workspaces/${encodeURIComponent(workspaceSlug)}/`)
                && queryKey[2] === "relations",
        }),
    });
}

export function useIssueAttachmentMutation(path: string, projectPath: string) {
    const queryClient = useQueryClient();
    const attachmentPath = (id: string) => `${projectPath}/attachments/${encodeURIComponent(id)}`;
    return useMutation({
        mutationFn: async (input: { file: File } | { removeId: string }) => {
            if ("removeId" in input) {
                await api.delete(attachmentPath(input.removeId));
                return;
            }
            const { file } = input;
            const { data } = await api.post<AttachmentUpload>(`${path}/attachments/`, {
                file_name: file.name,
                file_size: file.size,
                mime_type: file.type || "application/octet-stream",
            });
            try {
                const response = await fetch(data.upload.url, {
                    method: data.upload.method,
                    headers: data.upload.headers,
                    body: file,
                    credentials: "omit",
                });
                if (!response.ok) throw new Error(`File upload failed (${response.status}).`);
            } catch (error) {
                try {
                    await api.delete(attachmentPath(data.attachment.id));
                } catch {
                    throw new Error("File upload failed and its attachment record could not be removed.");
                }
                throw error;
            }
        },
        onSettled: () => Promise.all([
            queryClient.invalidateQueries({ queryKey: ["issue-section", path, "attachments"] }),
            queryClient.invalidateQueries({ queryKey: ["issue-section", path, "activity"] }),
        ]),
    });
}

async function getIssuesPage(
    workspaceSlug: string,
    projectId: string,
    filters: IssueRequestFilters,
    cursor: string | undefined,
    signal: AbortSignal,
) {
    const path = `/workspaces/${encodeURIComponent(workspaceSlug)}/projects/${encodeURIComponent(projectId)}/issues/`;
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...filters, cursor })) {
        if (value === undefined) continue;

        const values = Array.isArray(value) ? value : [String(value)];
        for (const item of values) params.append(key, item);
        if (arrayFilters.has(key) && values.length === 1) {
            // Fastify's oneOf accepts a repeated query key as an array without coercing it to a string.
            params.append(key, values[0]);
        }
    }

    const { data } = await api.get<IssuesPage>(path, { params, signal });
    return data;
}

export function useIssueMetadataIds(
    workspaceSlug: string,
    issue: Issue,
    filter: MetadataFilter,
    candidateIds: string[],
    missingCount: number,
) {
    const path = issueEndpoint(workspaceSlug, issue.project_id, issue.id);
    const candidates = [...new Set(candidateIds)].sort();

    return useQuery({
        queryKey: ["issue-section", path, "metadata", filter, issue.title, missingCount, candidates],
        enabled: missingCount > 0 && candidates.length > 0,
        retry: false,
        queryFn: async ({ signal }) => {
            const matches: string[] = [];
            const groups: string[][] = [];
            for (let start = 0; start < candidates.length; start += 24) {
                groups.push(candidates.slice(start, start + 24));
            }

            // A matching group contains at least one assignment. Split it until only verified IDs remain.
            while (groups.length > 0 && matches.length < missingCount) {
                const group = groups.pop()!;
                let cursor: string | undefined;
                let found = false;
                do {
                    const page = await getIssuesPage(workspaceSlug, issue.project_id, {
                        [filter]: group,
                        search: issue.title,
                        limit: 100,
                    }, cursor, signal);
                    found = page.data.some((item) => item.id === issue.id);
                    cursor = page.next_cursor || undefined;
                } while (!found && cursor);

                if (!found) continue;
                if (group.length === 1) {
                    matches.push(group[0]);
                } else {
                    const middle = Math.ceil(group.length / 2);
                    groups.push(group.slice(middle), group.slice(0, middle));
                }
            }
            return matches;
        },
    });
}

export function useIssues(
    workspaceSlug: string,
    projectId: string,
    filters: IssueFilters,
    { enabled = true, refetchInterval }: { enabled?: boolean; refetchInterval?: number | false } = {},
) {
    return useInfiniteQuery({
        queryKey: ["issues", workspaceSlug, projectId, filters],
        initialPageParam: undefined as string | undefined,
        enabled,
        refetchInterval,
        queryFn: ({ pageParam, signal }): Promise<IssuesPage> =>
            getIssuesPage(workspaceSlug, projectId, filters, pageParam, signal),
        getNextPageParam: (lastPage: IssuesPage) => lastPage.next_cursor || undefined,
    });
}

export function useAssignedIssueIds(
    workspaceSlug: string,
    projectId: string,
    userId: string | undefined,
    { enabled, refetchInterval }: { enabled: boolean; refetchInterval?: number | false },
) {
    return useQuery({
        queryKey: ["assigned-issue-ids", workspaceSlug, projectId, userId],
        enabled: enabled && Boolean(userId),
        refetchInterval,
        queryFn: async ({ signal }) => {
            if (!userId) return [];

            const ids: string[] = [];
            let cursor: string | undefined;
            do {
                const page = await getIssuesPage(workspaceSlug, projectId, { assignee: userId, limit: 100 }, cursor, signal);
                ids.push(...page.data.map((issue) => issue.id));
                cursor = page.next_cursor || undefined;
            } while (cursor);
            return ids;
        },
    });
}
function changeCachedIssueState(
    current: IssuesData | undefined,
    issueId: string,
    newStateId: string,
    expectedStateId?: string,
) {
    if (!current) return current;

    return {
        ...current,
        pages: current.pages.map((page) => ({
            ...page,
            data: page.data.map((issue) =>
                issue.id === issueId && (expectedStateId === undefined || issue.state_id === expectedStateId)
                    ? { ...issue, state_id: newStateId }
                    : issue,
            ),
        })),
    };
}

interface UpdateIssueStateParams {
    issueId: string;
    newStateId: string;
}

export function useUpdateIssueState(workspaceSlug: string, projectId: string) {
    const queryClient = useQueryClient();
    const queryKey = ["issues", workspaceSlug, projectId] as const;

    return useMutation({
        mutationFn: async ({ issueId, newStateId }: UpdateIssueStateParams) => {
            await api.patch(issueEndpoint(workspaceSlug, projectId, issueId), { state_id: newStateId });
        },

        onMutate: async ({ issueId, newStateId }) => {
            await queryClient.cancelQueries({ queryKey });
            const previous = queryClient.getQueriesData<IssuesData>({ queryKey });
            queryClient.setQueriesData<IssuesData>({ queryKey }, (current) =>
                changeCachedIssueState(current, issueId, newStateId),
            );
            return previous;
        },
        onError: (_error, { issueId, newStateId }, previous) => {
            for (const [key, data] of previous ?? []) {
                const original = data?.pages.flatMap((page) => page.data).find((issue) => issue.id === issueId);
                if (original) {
                    queryClient.setQueryData<IssuesData>(key, (current) =>
                        changeCachedIssueState(current, issueId, original.state_id, newStateId),
                    );
                }
            }
        },

        onSettled: (_data, _error, { issueId }) => Promise.all([
            queryClient.invalidateQueries({ queryKey }),
            queryClient.invalidateQueries({
                queryKey: ["issue", workspaceSlug, projectId, issueId],
                exact: true,
            }),
            queryClient.invalidateQueries({
                queryKey: ["issue-section", issueEndpoint(workspaceSlug, projectId, issueId), "activity"],
            }),
        ]),
    });
}

interface CreateIssueInput {
    title: string;
    description?: string;
    state_id: string;
    priority: IssuePriority;
    assignee_ids?: string[];
    label_ids?: string[];
    start_date?: string;
    due_date?: string;
    estimate_points?: number;
    parent_id?: string;
}

export function useCreateIssue(workspaceSlug: string, projectId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: CreateIssueInput) => {
            const workspace = encodeURIComponent(workspaceSlug);
            const project = encodeURIComponent(projectId);
            const path = `/workspaces/${workspace}/projects/${project}/issues/`;

            await api.post(path, input);
        },
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({ queryKey: ["issues", workspaceSlug, projectId] }),
            queryClient.invalidateQueries({ queryKey: ["assigned-issue-ids", workspaceSlug, projectId] }),
        ]),
    });
}
export async function getIssue(
    workspaceSlug: string,
    projectId: string,
    issueId: string,
    signal?: AbortSignal,
) {
    const { data } = await api.get<Issue>(issueEndpoint(workspaceSlug, projectId, issueId), { signal });
    return data;
}

export function useIssue(
    workspaceSlug: string,
    projectId: string,
    issueId: string,
) {
    return useQuery({
        queryKey: ["issue", workspaceSlug, projectId, issueId],
        queryFn: ({ signal }) => getIssue(workspaceSlug, projectId, issueId, signal),
    });
}

interface UpdateIssueInput {
    title: string;
    description: string;
}

export function useUpdateIssue(workspaceSlug: string, projectId: string, issueId: string) {
    const queryClient = useQueryClient();
    const issueQueryKey = ["issue", workspaceSlug, projectId, issueId] as const;
    const path = issueEndpoint(workspaceSlug, projectId, issueId);

    return useMutation({
        mutationFn: async (input: UpdateIssueInput) => {
            const { data } = await api.patch<Issue>(path, input);
            return data;
        },
        onSuccess: async (updatedIssue) => {
            await queryClient.cancelQueries({ queryKey: issueQueryKey, exact: true });
            queryClient.setQueryData(issueQueryKey, updatedIssue);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["issues", workspaceSlug, projectId] }),
                queryClient.invalidateQueries({ queryKey: ["issue-section", path, "activity"] }),
            ]);
        },
    });
}

export function useDeleteIssue(workspaceSlug: string, projectId: string, issueId: string) {
    const queryClient = useQueryClient();
    const listQueryKey = ["issues", workspaceSlug, projectId] as const;
    const issueQueryKey = ["issue", workspaceSlug, projectId, issueId] as const;
    const path = issueEndpoint(workspaceSlug, projectId, issueId);

    return useMutation({
        mutationFn: async () => {
            await api.delete(path);
        },
        onSuccess: async () => {
            await queryClient.cancelQueries({ queryKey: listQueryKey });
            queryClient.setQueriesData<IssuesData>({ queryKey: listQueryKey }, (current) => {
                if (!current) return current;
                return {
                    ...current,
                    pages: current.pages.map((page) => ({
                        ...page,
                        data: page.data.filter((issue) => issue.id !== issueId),
                    })),
                };
            });
            queryClient.removeQueries({ queryKey: issueQueryKey, exact: true });
            queryClient.removeQueries({ queryKey: ["issue-section", path] });
            await queryClient.invalidateQueries({ queryKey: listQueryKey });
        },
    });
}
