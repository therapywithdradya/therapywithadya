"use client";

import { useAuth } from "@clerk/nextjs";
import { useCallback } from "react";

const TOKEN_TIMEOUT_MS = 4000;

/**
 * fetch with a fresh login token. The login cookie lasts about a minute and is not
 * renewed while the browser is in the background, for example during a UPI payment.
 * If Clerk does not answer, the request still goes out with the cookie.
 */
export function useAuthFetch() {
  const { getToken } = useAuth();

  return useCallback(
    async (url: string, init: RequestInit = {}): Promise<Response> => {
      const token = await Promise.race([
        getToken().catch(() => null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), TOKEN_TIMEOUT_MS)),
      ]);
      const headers = new Headers(init.headers);
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return fetch(url, { ...init, headers });
    },
    [getToken],
  );
}
