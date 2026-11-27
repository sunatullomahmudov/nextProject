import NotificationList from "@/features/notifications/NotificationList";

export default async function NotificationsPage({
  params,
}: PageProps<"/workspaces/[workspaceSlug]/notifications">) {
  const { workspaceSlug } = await params;

  return <NotificationList key={workspaceSlug} slug={workspaceSlug} />;
}
