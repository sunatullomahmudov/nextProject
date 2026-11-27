import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";

export interface ProjectIssue {
  id: string;
  title: string;
  sequence_id: number;
  state_id: string;
  assignees: { user_id?: string; user?: { display_name: string; avatar_url: string | null } }[];
}

interface IssuePage {
  data: ProjectIssue[];
  next_cursor: string | null;
}

export default function useProjectIssues(path: string, group: "cycle" | "module", id?: string, enabled = true) {
  return useQuery({
    queryKey: id ? [`${group}-issues`, path, id] : ["project-issue-options", path],
    queryFn: async ({ signal }) => {
      const issues: ProjectIssue[] = [];
      let cursor: string | null = null;

      do {
        const params: { cycle?: string; module?: string; cursor?: string; limit: number } = {
          [group]: id,
          cursor: cursor ?? undefined,
          limit: 100,
        };
        const res = await api.get<IssuePage>(`${path}/issues/`, { params, signal });
        issues.push(...res.data.data);
        cursor = res.data.next_cursor;
      } while (cursor);

      return issues;
    },
    enabled,
    retry: false,
    refetchOnWindowFocus: false,
  });
}
