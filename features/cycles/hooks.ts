import { useQuery } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import type { CycleDetails } from "./types";

export function useCycle(path: string, projectId: string, cycleId: string) {
  return useQuery({
    queryKey: ["cycle", path, cycleId],
    queryFn: async ({ signal }) => {
      const res = await api.get<CycleDetails>(
        `${path}/cycles/${encodeURIComponent(cycleId)}`,
        { signal },
      );

      if (res.data.project_id !== projectId) {
        throw new Error("Cycle not found in this project.");
      }

      return res.data;
    },
    retry: false,
    refetchOnWindowFocus: false,
  });
}
