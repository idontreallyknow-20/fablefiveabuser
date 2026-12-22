import { NextRequest, NextResponse } from "next/server";
import { fetchWeather } from "@/lib/weather/fetchWeather";

export const revalidate = 0;

// small in-memory cache; open-meteo asks clients to be reasonable
const cache = new Map<string, { at: number; data: unknown }>();
const TTL = 10 * 60 * 1000;

export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get("lat") ?? "43.6532");
  const lon = Number(req.nextUrl.searchParams.get("lon") ?? "-79.3832");
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return NextResponse.json({ error: "Invalid coordinates" }, { status: 400 });
  }
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) {
    return NextResponse.json(hit.data, {
      headers: { "cache-control": "public, max-age=300" },
    });
  }

  try {
    const data = await fetchWeather(lat, lon);
    cache.set(key, { at: Date.now(), data });
    return NextResponse.json(data, {
      headers: { "cache-control": "public, max-age=300" },
    });
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Weather service unavailable" }, { status: 502 });
  }
}
