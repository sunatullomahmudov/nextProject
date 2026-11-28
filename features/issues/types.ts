export interface Issue {
    id: string;
    workspace_id: string;
    project_id: string;
    sequence_id: number;
    title: string;
    description: string | null;
    state_id: string;
    priority: string;
    parent_id: string | null;
    estimate_points: number | null;
    start_date: string | null;
    due_date: string | null;
    completed_at: string | null;
    created_by_id: string;
    sort_order: number;
    created_at: string;
    updated_at: string;
    assignees: IssueAssignee[];
    labels: IssueLabel[];
}

interface IssueUser {
    id: string;
    display_name: string;
    avatar_url: string | null;
}

interface IssueAssignee {
    user_id: string;
    user?: IssueUser;
}

interface IssueLabel {
    label_id: string;
    label?: { id: string; name: string; color: string };
}

export interface IssueComment {
    id: string;
    author_id: string;
    author: IssueUser;
    body: string;
    parent_comment_id: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
}

export const relationNames = {
    blocks: "Blocks",
    blocked_by: "Blocked by",
    relates_to: "Relates to",
    duplicates: "Duplicates",
} as const;

export type IssueRelationType = keyof typeof relationNames;

export interface IssueRelation {
    id: string;
    relation_type: IssueRelationType;
    related_issue: Pick<Issue, "id" | "project_id" | "sequence_id" | "title">;
}

export type IssueRelations = Record<IssueRelationType, IssueRelation[]>;

export interface IssueActivityPage {
    data: {
        id: string;
        actor: IssueUser;
        action: string;
        field: string | null;
        old_value: string | null;
        new_value: string | null;
        created_at: string;
    }[];
    next_cursor: string | null;
}

export interface IssueAttachment {
    id: string;
    file_name: string;
    file_size: number;
    uploaded_by_id: string;
    download_url: string;
}

export interface AttachmentUpload {
    attachment: IssueAttachment;
    upload: { url: string; method: string; headers: Record<string, string> };
}

export interface IssuesPage {
    data: Issue[];
    next_cursor: string | null;
    group_by?: "state" | "priority" | "assignee";
    groups?: {
        key: string;
        issues: Issue[];
    }[];
}
export const issuePriorities = ["urgent", "high", "medium", "low", "none"] as const;

export type IssuePriority = (typeof issuePriorities)[number];

export interface IssueFilters {
    search?: string;
    state?: string;
    priority?: string;
    assignee?: string;
    label?: string;
    cycle?: string;
    module?: string;
    sort_by?: "created_at" | "updated_at" | "priority" | "due_date" | "sort_order";
    order?: "asc" | "desc";
}

