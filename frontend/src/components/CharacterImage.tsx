import { useState } from "react";

/**
 * Renders a character's image (hot-linked from the wiki CDN) with a graceful
 * monogram fallback when there's no URL or the image fails to load.
 */
export function CharacterImage({
  src,
  name,
  className = "",
  monoSize = "text-4xl",
}: {
  src?: string | null;
  name: string;
  className?: string;
  monoSize?: string;
}) {
  const [err, setErr] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const initials = name.split(/\s+/).map((w) => w[0]).slice(0, 3).join("").toUpperCase();
  // route wiki-CDN images through the backend proxy (avoids browser hot-link blocks)
  const resolved = src && src.startsWith("https://static.wikia.nocookie.net/")
    ? `/api/img?u=${encodeURIComponent(src)}`
    : src;

  if (!src || err) {
    return (
      <div className={`grid h-full w-full place-items-center bg-gradient-to-br from-parchment-200 to-parchment-300 dark:from-florian-700 dark:to-florian-600 ${className}`}>
        <span className={`font-poster ${monoSize} text-ink/20 dark:text-parchment-100/20`}>{initials || "?"}</span>
      </div>
    );
  }
  return (
    <img
      src={resolved ?? undefined}
      alt={name}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => setErr(true)}
      className={`char-img transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
    />
  );
}
