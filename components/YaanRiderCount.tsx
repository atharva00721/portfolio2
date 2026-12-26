"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

/** Live rider sign-up count. Renders nothing unless the request succeeds. */
export default function YaanRiderCount({ url }: { url: string }) {
  const [riders, setRiders] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const count: unknown = data?.riders;
        if (typeof count === "number" && Number.isInteger(count) && count > 0) setRiders(count);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [url]);

  if (riders === null) return null;

  return (
    <div>
      <div className="text-xs font-mono uppercase tracking-widest opacity-60 mb-1 flex items-center gap-1">
        <Users size={10} /> Riders
      </div>
      <p className="text-lg font-bold">{riders.toLocaleString("en-IN")}</p>
    </div>
  );
}
