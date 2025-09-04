import { Lock } from "lucide-react";

export function PropertyStats() {
  return (
    <div className="flex flex-col gap-4 rounded-lg border p-4">
      <div className="text-foreground flex items-center gap-2 text-lg font-semibold tracking-tight">
        <span>Stats</span>
        <Lock className="text-muted-foreground h-4 w-4" />
      </div>
      <div className="grid grid-cols-4 gap-6">
        {/* Stat Item */}
        <div className="bg-muted/40 flex items-center justify-between gap-4 rounded-lg border px-4 py-2">
          <span className="text-foreground text-sm font-medium tracking-tight">
            Address Request
          </span>
          <span
            className="inline-flex min-w-10 items-center justify-center rounded-full px-3 py-1 text-sm font-semibold text-white"
            style={{ background: "#31A9E2" }}
          >
            02
          </span>
        </div>
        <div className="bg-muted/40 flex items-center justify-between gap-4 rounded-lg border px-4 py-2">
          <span className="text-foreground text-sm font-medium tracking-tight">
            Offers
          </span>
          <span
            className="inline-flex min-w-10 items-center justify-center rounded-full px-3 py-1 text-sm font-semibold text-white"
            style={{ background: "#8F4BE7" }}
          >
            03
          </span>
        </div>
        <div className="bg-muted/40 flex items-center justify-between gap-4 rounded-lg border px-4 py-2">
          <span className="text-foreground text-sm font-medium tracking-tight">
            Shared
          </span>
          <span
            className="inline-flex min-w-10 items-center justify-center rounded-full px-3 py-1 text-sm font-semibold text-white"
            style={{ background: "#2E7F32" }}
          >
            12
          </span>
        </div>
        <div className="bg-muted/40 flex items-center justify-between gap-4 rounded-lg border px-4 py-2">
          <span className="text-foreground text-sm font-medium tracking-tight">
            Favorite
          </span>
          <span
            className="inline-flex min-w-10 items-center justify-center rounded-full px-3 py-1 text-sm font-semibold text-white"
            style={{ background: "#DB7B1B" }}
          >
            03
          </span>
        </div>
      </div>
    </div>
  );
}
