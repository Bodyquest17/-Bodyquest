"use client";

import { useState } from "react";
import { Users } from "lucide-react";

export function LeaderboardAvatar({ src, className }: { src: string | null; className: string }) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  return (
    <span aria-hidden="true" className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent/10 text-accent ${className}`}>
      <Users className="h-[45%] w-[45%]" />
      {src && src !== failedSource && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy"
          referrerPolicy="no-referrer" onError={() => setFailedSource(src)} />
      )}
    </span>
  );
}
