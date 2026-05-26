"use client";

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

export function AuthLogoutListener() {
  const router = useRouter();

  const handleLogout = useCallback(() => {
    router.push("/login");
  }, [router]);

  useEffect(() => {
    window.addEventListener("auth:logout", handleLogout);

    return () => {
      window.removeEventListener("auth:logout", handleLogout);
    };
  }, [handleLogout]);

  return null;
}
