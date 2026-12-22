import { NextResponse } from "next/server";
import { fetchLyrics, type LyricsPayload } from "@/lib/lyrics/fetchLyrics";

// Server-side proxy to LRCLIB so the browser never talks to a third party.
// Responses are cached in-memory per artist+title; a genuine "not found"
// caches too (it will not appear mid-song), but network failures do not.

const CACHE_MAX = 200;
const cache = new Map<string, LyricsPayload>();

function remember(key: string, payload: LyricsPayload) {
  if (cache.size >= CACHE_MAX) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, payload);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const artist = url.searchParams.get("artist")?.trim() ?? "";
  const title = url.searchParams.get("title")?.trim() ?? "";
  const durationRaw = Number(url.searchParams.get("durationS"));
  const durationS =
    Number.isFinite(durationRaw) && durationRaw > 0 ? Math.round(durationRaw) : null;

  if (!artist || !title) {
    return NextResponse.json({ error: "artist and title are required" }, { status: 400 });
  }

  const key = `${artist.toLowerCase()}::${title.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit) return NextResponse.json(hit);

  const empty: LyricsPayload = { synced: null, plain: null };
  try {
    const payload = await fetchLyrics(artist, title, durationS);
    remember(key, payload);
    return NextResponse.json(payload);
  } catch {
    // network failure / timeout: report "no lyrics" but do not cache it
    return NextResponse.json(empty);
  }
}
