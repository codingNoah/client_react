import { Handshake, HandCoins, Calendar } from "lucide-react";

export function DealOverview() {
  return (
    <div className="flex flex-col gap-4 rounded-lg">
      <div className="text-foreground bg-muted/60 w-full rounded-lg py-2 text-center text-xl tracking-tight">
        Deal Overview
      </div>
      <div className="grid grid-cols-2 gap-6">
        {/* Deal Type */}
        <div className="flex flex-col items-center gap-1">
          <Handshake className="text-muted-foreground h-6 w-6" />
          <span className="text-muted-foreground text-sm">Deal Type</span>
          <span className="text-foreground text-lg font-bold tracking-tight">
            Subject To
          </span>
        </div>
        {/* Asking Price */}
        <div className="flex flex-col items-center gap-1">
          <HandCoins className="text-muted-foreground h-6 w-6" />
          <span className="text-muted-foreground text-sm">Asking Price:</span>
          <span className="text-foreground text-lg tracking-tight">
            $350,200
          </span>
        </div>
      </div>
      {/* Loan Stats Table */}
      <div className="bg-muted rounded-lg border p-4 text-sm">
        <div className="grid grid-cols-2 gap-y-2">
          <div className="text-muted-foreground">Loan Type</div>
          <div className="text-foreground text-right">Conventional</div>
          <div className="text-muted-foreground">Loan Balance:</div>
          <div className="text-foreground text-right">$296,782</div>
          <div className="text-muted-foreground">PITI</div>
          <div className="text-foreground text-right">$2,641</div>
          <div className="text-muted-foreground">Interest Rate</div>
          <div className="text-foreground text-right">7.625%</div>
          <div className="text-muted-foreground">EMD</div>
          <div className="text-foreground text-right">$5,000</div>
          <div className="text-muted-foreground">Occupancy</div>
          <div className="text-foreground text-right">At Closing</div>
        </div>
      </div>
      <div className="border-primary/60 bg-accent/10 rounded-lg border p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-foreground tracking-tight">Offers Deadline</h3>
          <div className="flex items-end gap-4 text-center">
            <div className="flex flex-col">
              <span className="text-lg leading-none font-semibold tabular-nums">
                04
              </span>
              <span className="text-muted-foreground text-xs tracking-wide uppercase">
                Days
              </span>
            </div>
            <span className="text-muted-foreground text-lg">:</span>
            <div className="flex flex-col">
              <span className="text-lg leading-none font-semibold tabular-nums">
                12
              </span>
              <span className="text-muted-foreground text-xs tracking-wide uppercase">
                Hours
              </span>
            </div>
            <span className="text-muted-foreground text-lg">:</span>
            <div className="flex flex-col">
              <span className="text-lg leading-none font-semibold tabular-nums">
                20
              </span>
              <span className="text-muted-foreground text-xs tracking-wide uppercase">
                Minutes
              </span>
            </div>
          </div>
        </div>
      </div>
      {/* Dates Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="bg-muted flex flex-col gap-1 rounded-lg border p-4">
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4" /> Maturity Date:
          </div>
          <div className="text-foreground">February 1, 2054</div>
        </div>
        <div className="bg-muted flex flex-col gap-1 rounded-lg border p-4">
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4" /> Close of Escrow
          </div>
          <div className="text-foreground">July 20, 2025</div>
        </div>
      </div>
    </div>
  );
}
