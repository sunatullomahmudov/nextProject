import { useQuery } from "@tanstack/react-query";
import { useGetMe } from "@/features/auth/hooks";
import { getMembers } from "@/features/members/api";

export default function useProjectPermission(slug: string) {
  const { data: user } = useGetMe();
  const { data: members = [], isError } = useQuery({
    queryKey: ["workspace-members", slug],
    queryFn: ({ signal }) => getMembers(slug, signal),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const role = members.find((member) => member.user_id === user?.id)?.role;
  return !isError && (role === "owner" || role === "admin" || role === "member");
}
