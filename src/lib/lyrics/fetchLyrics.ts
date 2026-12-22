import { parseLrc, type SyncedLine } from "@/lib/lyrics/lrc";

interface LrclibRecord {
  trackName?: string | null;
  artistName?: string | null;
  duration?: number | null;
  syncedLyrics?: string | null;
  plainLyrics?: string | null;
}

export interface LyricsPayload {
  synced: SyncedLine[] | null;
  plain: string | null;
}

const USER_AGENT = "Orbit/1.0 (personal dashboard)";

function pickBest(
  items: LrclibRecord[],
  artist: string,
  title: string,
  durationS: number | null,
): LrclibRecord | null {
  const norm = (s: string | null | undefined) => (s ?? "").toLowerCase().trim();
  let best: LrclibRecord | null = null;
  let bestScore = -Infinity;
  for (const item of items) {
    let score = 0;
    if (norm(item.trackName) === norm(title)) score += 4;
    const a = norm(item.artistName);
    if (a && (a.includes(norm(artist)) || norm(artist).includes(a))) score += 3;
    if (item.syncedLyrics) score += 2;
    else if (item.plainLyrics) score += 1;
    if (durationS && item.duration) {
      score -= Math.min(2, Math.abs(item.duration - durationS) / 15);
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

async function lookup(
  artist: string,
  title: string,
  durationS: number | null,
): Promise<LrclibRecord | null> {
  const init: RequestInit = {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(8000),
  };

  const params = new URLSearchParams({ artist_name: artist, track_name: title });
  if (durationS) params.set("duration", String(durationS));
  const res = await fetch(`https://lrclib.net/api/get?${params.toString()}`, init);
  if (res.ok) return (await res.json()) as LrclibRecord;
  if (res.status !== 404) throw new Error(`lrclib ${res.status}`);

  const search = await fetch(
    `https://lrclib.net/api/search?q=${encodeURIComponent(`${artist} ${title}`)}`,
    init,
  );
  if (!search.ok) throw new Error(`lrclib search ${search.status}`);
  const items = (await search.json()) as LrclibRecord[];
  return pickBest(Array.isArray(items) ? items : [], artist, title, durationS);
}

/** Synced and plain lyrics from LRCLIB. Throws when the service can't be reached. */
export async function fetchLyrics(
  artist: string,
  title: string,
  durationS: number | null,
): Promise<LyricsPayload> {
  const record = await lookup(artist, title, durationS);
  const synced = record?.syncedLyrics ? parseLrc(record.syncedLyrics) : null;
  return {
    synced: synced && synced.length > 0 ? synced : null,
    plain: record?.plainLyrics?.trim() ? record.plainLyrics : null,
  };
}
