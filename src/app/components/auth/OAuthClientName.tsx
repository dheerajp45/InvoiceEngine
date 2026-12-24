"use client";

import { useEffect, useState } from "react";
import { authClient } from "../../../../lib/auth-client";

/**
 * The connecting AI tool's name ("ChatGPT", "Claude"), read from its
 * registration. `loaded` turns true once the lookup finished (found or not),
 * so the consent page can keep Allow disabled until then.
 */
export function useOAuthClient(clientId: string | null, signedIn: boolean) {
  const [name, setName] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    const request = signedIn
      ? authClient.$fetch<{ client_name?: string }>("/oauth2/public-client", {
          method: "GET",
          query: { client_id: clientId },
        })
      : authClient.$fetch<{ client_name?: string }>("/oauth2/public-client-prelogin", {
          method: "POST",
          body: { client_id: clientId },
        });
    request
      .then((result) => {
        const clientName = result.data?.client_name?.trim();
        if (!cancelled && clientName) setName(clientName.slice(0, 60));
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [clientId, signedIn]);

  return { name: name ?? "your AI tool", loaded };
}

/** Just the name; falls back to "your AI tool" until it loads or if it can't. */
export function useOAuthClientName(clientId: string | null, signedIn: boolean) {
  return useOAuthClient(clientId, signedIn).name;
}
