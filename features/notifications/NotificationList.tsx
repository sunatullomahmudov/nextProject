"use client";

import { useState } from "react";
import { Alert, Avatar, Button, Tab, Tabs } from "@mui/material";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/shared/api/client";
import { getRequestError } from "@/shared/api/workspaceApi";

const messages = {
  issue_assigned: "assigned you an issue",
  comment_added: "commented on an issue",
  mentioned: "mentioned you",
};

interface Notification {
  id: string;
  type: keyof typeof messages;
  is_read: boolean;
  created_at: string;
  actor: {
    display_name: string;
    avatar_url: string | null;
  };
}

interface NotificationPage {
  data: Notification[];
  unread_count: number;
  next_cursor: string | null;
}

function formatTime(date: string) {
  const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60000);

  if (minutes < 1) return "Now";
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
  return `${Math.floor(minutes / 1440)}d`;
}

function NotificationRow({
  notification,
  disabled,
  onRead,
}: {
  notification: Notification;
  disabled: boolean;
  onRead: (id: string) => void;
}) {
  const { actor, created_at, id, is_read, type } = notification;
  const content = (
    <>
      <Avatar
        src={actor.avatar_url ?? undefined}
        aria-hidden="true"
        className="size-7 bg-orange-50 text-xs text-orange-800"
      >
        {actor.display_name.slice(0, 2).toUpperCase()}
      </Avatar>
      <span className="min-w-0 break-words">
        <strong>{actor.display_name}</strong> {messages[type]}
      </span>
      <time
        dateTime={created_at}
        title={new Date(created_at).toLocaleString()}
        className="text-right text-xs text-muted-foreground"
      >
        {formatTime(created_at)}
      </time>
      {is_read ? <span /> : <span className="size-2 rounded-full bg-orange-600" aria-hidden="true" />}
    </>
  );

  const row = "grid w-full grid-cols-[28px_minmax(0,1fr)_auto_8px] items-center gap-3 px-3 py-3 text-left text-sm sm:px-4";

  return (
    <li>
      {is_read ? (
        <div className={row}>{content}</div>
      ) : (
        <button
          type="button"
          onClick={() => onRead(id)}
          disabled={disabled}
          className={`${row} cursor-pointer hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-600 disabled:cursor-wait`}
        >
          {content}
          <span className="sr-only">Mark as read</span>
        </button>
      )}
    </li>
  );
}

export default function NotificationList({ slug }: { slug: string }) {
  const path = `/workspaces/${encodeURIComponent(slug)}/notifications`;
  const [tab, setTab] = useState<"all" | "unread">("all");
  const queryClient = useQueryClient();
  const list = useInfiniteQuery({
    queryKey: ["notifications", slug, tab],
    queryFn: async ({ pageParam, signal }) => {
      const res = await api.get<NotificationPage>(`${path}/`, {
        params: {
          read: tab === "unread" ? "false" : undefined,
          cursor: pageParam ?? undefined,
        },
        signal,
      });

      return res.data;
    },
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.next_cursor,
    retry: false,
  });

  const markRead = useMutation({
    mutationFn: async (id?: string) => {
      if (id) {
        await api.post(`${path}/${encodeURIComponent(id)}/read`);
      } else {
        await api.post(`${path}/read-all`);
      }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notifications", slug] });
    },
  });

  const notifications = list.data?.pages.flatMap((page) => page.data) ?? [];
  const unreadCount = list.data?.pages[0].unread_count ?? 0;
  const listError = list.error && !list.isFetchNextPageError;

  return (
    <section className="work-page">
      <div className="page-header">
        <h1 className="page-title">Notifications</h1>
        <Button
          variant="contained"
          className="create-button"
          disabled={unreadCount === 0 || markRead.isPending}
          onClick={() => markRead.mutate(undefined)}
        >
          Mark all as read
        </Button>
      </div>

      <Tabs
        value={tab}
        onChange={(_, value: "all" | "unread") => setTab(value)}
        aria-label="Filter notifications"
        className="mb-4 border-b border-border"
        sx={{
          "& .MuiTabs-indicator": { backgroundColor: "#d63a0c" },
          "& .MuiTab-root": { minWidth: "auto", color: "var(--muted-foreground)", textTransform: "none" },
          "& .MuiTab-root.Mui-selected": { color: "var(--foreground)", fontWeight: 600 },
        }}
      >
        <Tab id="notifications-all-tab" value="all" label="All" aria-controls="notifications-panel" />
        <Tab
          id="notifications-unread-tab"
          value="unread"
          label={list.data ? `Unread ${unreadCount}` : "Unread"}
          aria-controls="notifications-panel"
        />
      </Tabs>

      <div id="notifications-panel" role="tabpanel" aria-labelledby={`notifications-${tab}-tab`} className="max-w-[860px] space-y-3">
        {markRead.error && <Alert severity="error">{getRequestError(markRead.error)}</Alert>}
        {list.isPending && <p className="page-message" role="status">Loading notifications…</p>}
        {listError && (
          <Alert severity="error" action={<Button onClick={() => list.refetch()}>Retry</Button>}>
            {getRequestError(list.error)}
          </Alert>
        )}
        {list.isSuccess && notifications.length === 0 && (
          <p className="page-message">{tab === "unread" ? "No unread notifications." : "No notifications yet."}</p>
        )}
        {notifications.length > 0 && (
          <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {notifications.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                disabled={markRead.isPending}
                onRead={(id) => markRead.mutate(id)}
              />
            ))}
          </ul>
        )}
        {list.isFetchNextPageError && <Alert severity="error">{getRequestError(list.error)}</Alert>}
        {list.hasNextPage && (
          <Button
            className="normal-case"
            color="inherit"
            disabled={list.isFetching || markRead.isPending}
            onClick={() => list.fetchNextPage()}
          >
            {list.isFetchingNextPage ? "Loading…" : "Load more"}
          </Button>
        )}
      </div>
    </section>
  );
}
