import "server-only";
import { Users } from "lucide-react";

async function getRiders(): Promise<number | null> {
  const key = process.env.YAAN_STATS_API_KEY;
  if (!key) return null;
  try {
    const response = await fetch("https://yaancabs.in/api/public/stats", {
      headers: { Authorization: `Bearer ${key}` },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(3500),
      redirect: "error",
    });
    if (!response.ok) return null;
    const count = (await response.json())?.riders;
    return Number.isSafeInteger(count) && count >= 0 ? count : null;
  } catch {
    return null;
  }
}

export default async function YaanRiderCount() {
  const riders = await getRiders();
  if (riders === null) return null;

  return (
    <div>
      <div className="mb-1 flex items-center gap-1 font-mono text-xs uppercase tracking-widest text-ink-muted">
        <Users size={10} /> Riders
      </div>
      <p className="text-lg font-bold">{riders.toLocaleString("en-IN")}</p>
    </div>
  );
}
