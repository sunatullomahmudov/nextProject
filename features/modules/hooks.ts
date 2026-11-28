import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { getProjectMembers } from "@/features/members/projectApi";
import type { ModuleDetails } from "./types";

export function useModule(path: string, projectId: string, moduleId: string) {
  return useQuery({
    queryKey: ["module", path, moduleId],
    queryFn: async ({ signal }) => {
      const res = await api.get<ModuleDetails>(
        `${path}/modules/${encodeURIComponent(moduleId)}`,
        { signal },
      );

      if (res.data.project_id !== projectId) {
        throw new Error("Module not found in this project.");
      }

      return res.data;
    },
    retry: false,
    refetchOnWindowFocus: false,
  });
}

export function useModuleLeads(path: string) {
  return useQuery({
    queryKey: ["project-members", path],
    queryFn: ({ signal }) => getProjectMembers(path, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
}
