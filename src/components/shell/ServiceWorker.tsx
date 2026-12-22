"use client";

import { useEffect } from "react";
import { asset } from "@/lib/host";

export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(asset("/sw.js")).catch(() => {
      // offline support unavailable; the app still works online
    });
  }, []);
  return null;
}
