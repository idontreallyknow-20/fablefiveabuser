"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { STATIC_HOST } from "@/lib/host";

/**
 * Sends signed-out visitors to the sign-in page. On a server the middleware
 * does this; a static host has no middleware, so the browser does. It only
 * decides what to show: the data itself is protected by row level security.
 */
export function SignedIn({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ok, setOk] = useState(!STATIC_HOST);

  useEffect(() => {
    if (!STATIC_HOST) return;
    const { auth } = supabaseBrowser();
    const signIn = () => router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    auth.getSession().then(({ data }) => (data.session ? setOk(true) : signIn()), signIn);
    const { data } = auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") signIn();
    });
    return () => data.subscription.unsubscribe();
  }, [router, pathname]);

  return ok ? <>{children}</> : null;
}
