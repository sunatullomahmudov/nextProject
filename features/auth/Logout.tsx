"use client";

import { useLogout } from "./hooks";

export default function Logout() {
  const { mutate, isPending } = useLogout();

  return (
    <button onClick={() => mutate()} disabled={isPending} className="cursor-pointer rounded-lg bg-red-600 px-5 py-2 text-white">{isPending ? "Loading..." : "Logout"}</button>
  );
}