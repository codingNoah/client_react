import { Lock } from "lucide-react";
import * as React from "react";

interface StatItem {
  id: string;
  label: string;
  value: number;
  color: string; // background color token
}

// Responsive stats grid.
// - 2 cols on small screens, 4 on md+
// - Animates value changes
export function PropertyStats({
  stats,
}: {
  stats?: Partial<Record<string, number>>;
}) {
  const base: StatItem[] = [
    {
      id: "addressRequests",
      label: "Address Request",
      value: 2,
      color: "#31A9E2",
    },
    { id: "offers", label: "Offers", value: 3, color: "#8F4BE7" },
    { id: "shared", label: "Shared", value: 12, color: "#2E7F32" },
    { id: "favorite", label: "Favorite", value: 3, color: "#DB7B1B" },
  ];

  const merged = base.map((b) => ({ ...b, value: stats?.[b.id] ?? b.value }));

  return (
    <section
      className="flex flex-col gap-4 rounded-lg border p-4 sm:p-5"
      aria-labelledby="property-stats-heading"
    >
      <header className="flex items-center gap-2">
        <h2
          id="property-stats-heading"
          className="text-foreground text-base font-semibold tracking-tight sm:text-lg"
        >
          Stats
        </h2>
        <Lock className="text-muted-foreground h-4 w-4" aria-hidden />
      </header>
      <ul
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
        aria-label="Property statistics"
      >
        {merged.map((s) => (
          <li
            key={s.id}
            className="group bg-muted/40 hover:bg-muted flex min-w-0 items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-colors sm:px-4 sm:py-3"
          >
            <span className="text-foreground min-w-0 truncate pr-1 text-[11px] font-medium tracking-tight sm:text-xs md:text-sm">
              {s.label}
            </span>
            <span
              className="inline-flex w-min min-w-9 flex-shrink-0 items-center justify-center self-start rounded-full px-2 py-1 text-xs font-semibold text-white sm:min-w-10 sm:px-3 sm:text-sm"
              style={{ background: s.color }}
              aria-label={`${s.label} count`}
            >
              <AnimatedNumber value={s.value} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AnimatedNumber({ value }: { value: number }) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const prev = React.useRef(value);
  React.useEffect(() => {
    if (!ref.current) return;
    if (prev.current !== value) {
      ref.current.animate(
        [
          { transform: "translateY(4px)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 200, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
      );
      prev.current = value;
    }
  }, [value]);
  return <span ref={ref}>{value.toString().padStart(2, "0")}</span>;
}
