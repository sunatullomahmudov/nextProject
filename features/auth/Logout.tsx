"use client";

import { useRouter } from "next/navigation";
import { logout } from "./auth";
import { clearTokens, getRefreshToken } from "./session";

export default function Logout() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      const refreshToken = getRefreshToken();

      if (refreshToken) {
        await logout({ refresh_token: refreshToken });
      }
    } catch (error) {
      console.log(error);
    } finally {
      clearTokens();
      router.replace("/login");
    }
  };

  return (
    <button onClick={handleLogout} className="cursor-pointer rounded-lg bg-red-600 px-5 py-2 text-white">Logout</button>
  );
}