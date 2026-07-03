import { useEffect, useRef, ReactNode } from "react";

/**
 * Fades + slides children in when they scroll into view (once).
 * Reveals eagerly and has safety fallbacks so text can NEVER stay hidden:
 *  - reveals immediately if it's already in/near the viewport on mount
 *  - triggers a little before fully entering (positive bottom rootMargin)
 *  - a timeout backstop forces the reveal if the observer never fires
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => el.classList.add("is-in");

    // already in (or just below) the viewport on mount → reveal now
    if (el.getBoundingClientRect().top < window.innerHeight * 1.05) {
      show();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            show();
            io.unobserve(el);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px 12% 0px" },
    );
    io.observe(el);

    // backstop: content must never remain invisible
    const t = window.setTimeout(() => { show(); io.disconnect(); }, 1400);

    return () => { io.disconnect(); clearTimeout(t); };
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
