"use client";

import { useLogout } from "./hooks";

export default function Logout() {
  const logoutMutation = useLogout();

  return (
    <button
      onClick={() => logoutMutation.mutate()}
      disabled={logoutMutation.isPending}
      className="cursor-pointer rounded-lg bg-red-600 px-5 py-2 text-white"
    >
      Logout
    </button>
  );
}
