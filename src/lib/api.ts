import { STATIC_HOST } from "@/lib/host";
import { fetchWeather } from "@/lib/weather/fetchWeather";
import { fetchLyrics } from "@/lib/lyrics/fetchLyrics";

const json = (data: unknown, status = 200) => Response.json(data, { status });

/** Calls one of the app's own API routes. On a static host there are none, so this answers instead. */
export async function api(path: string, init?: RequestInit): Promise<Response> {
  if (!STATIC_HOST) return fetch(path, init);
  const url = new URL(path, window.location.origin);
  switch (url.pathname) {
    case "/api/weather":
      return json(
        await fetchWeather(Number(url.searchParams.get("lat")), Number(url.searchParams.get("lon"))),
      );
    case "/api/lyrics":
      return json(
        await fetchLyrics(
          url.searchParams.get("artist") ?? "",
          url.searchParams.get("title") ?? "",
          Number(url.searchParams.get("durationS")) || null,
        ),
      );
    case "/api/spotify/status":
    case "/api/google/status":
    case "/api/assistant":
      return json({ configured: false, connected: false });
    case "/api/auth/signup":
      return json({ open: false });
    default:
      return json({ error: "This needs a server, and this copy of Orbit has none." }, 501);
  }
}
