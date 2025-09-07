import { UserCard } from "@/components/shared/UserCard";
import { ChevronDown, Check, X, Undo2, Lock } from "lucide-react";
import * as React from "react";

// Responsive & accessible offer summary list.
// - Mobile: stacked layout with actions always visible below price (compact buttons)
// - md+: horizontal row, actions appear on hover/focus for cleaner scanability
export default function OfferSummary() {
  const offers = React.useMemo(
    () =>
      Array.from({ length: 3 }).map(() => ({
        id: crypto.randomUUID(),
        name: "Annette Black",
        location: "Vermont VT",
        avatar: "/src/assets/profile-1.jpg",
        amount: 178000,
      })),
    [],
  );

  return (
    <section
      className="flex flex-col gap-4 rounded-lg border p-4 sm:p-5"
      aria-labelledby="offer-summary-heading"
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h2
            id="offer-summary-heading"
            className="text-foreground text-base font-semibold tracking-tight sm:text-lg"
          >
            Offers
          </h2>
          <ChevronDown className="text-muted-foreground h-4 w-4" aria-hidden />
          <Lock className="text-muted-foreground h-4 w-4" aria-hidden />
        </div>
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <span className="text-muted-foreground text-xs font-medium sm:text-sm">
            {offers.length} total
          </span>
          <button
            type="button"
            className="text-primary focus-visible:ring-primary/50 rounded text-sm font-medium hover:underline focus:outline-none focus-visible:ring-2"
          >
            View all
          </button>
        </div>
      </header>
      <ul className="flex flex-col gap-3" aria-label="Latest offers">
        {offers.map((offer) => (
          <li
            key={offer.id}
            className="group bg-muted/40 rounded-lg border px-4 py-3 sm:px-5 sm:py-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2">
                <UserCard
                  name={offer.name}
                  location={offer.location}
                  profilePicture={offer.avatar}
                  size="sm"
                />
                <span
                  className="text-foreground flex-shrink-0 text-base font-semibold tracking-tight sm:text-lg"
                  aria-label="Offer amount"
                >
                  {new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                  }).format(offer.amount)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 sm:ml-auto">
                {/* Desktop hover actions */}
                <div className="hidden items-center gap-2 sm:flex sm:opacity-100 sm:transition-opacity sm:focus-within:opacity-100">
                  <IconCircleButton
                    label="Accept"
                    color="#1D7A33"
                    bg="#E6F6E9"
                    icon={Check}
                  />
                  <IconCircleButton
                    label="Decline"
                    color="#B3261E"
                    bg="#F9E5E5"
                    icon={X}
                  />
                  <IconCircleButton
                    label="Counter"
                    color="#0A58F5"
                    bg="#E0EAFF"
                    icon={Undo2}
                  />
                </div>
                {/* Mobile overflow menu trigger */}
              </div>
              {/* Mobile inline actions */}
              <div className="flex w-full gap-2 sm:hidden">
                <ActionPill
                  label="Accept"
                  color="#1D7A33"
                  bg="#E6F6E9"
                  icon={Check}
                />
                <ActionPill
                  label="Decline"
                  color="#B3261E"
                  bg="#F9E5E5"
                  icon={X}
                />
                <ActionPill
                  label="Counter"
                  color="#0A58F5"
                  bg="#E0EAFF"
                  icon={Undo2}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface IconCircleButtonProps {
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  color: string;
  bg: string;
}

function IconCircleButton({
  icon: Icon,
  label,
  color,
  bg,
}: IconCircleButtonProps) {
  return (
    <button
      type="button"
      className="focus-visible:ring-primary/50 flex h-9 w-9 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2"
      style={{ background: bg }}
      aria-label={label + " offer"}
    >
      <Icon className="h-4 w-4" style={{ color }} />
    </button>
  );
}

function ActionPill({ icon: Icon, label, color, bg }: IconCircleButtonProps) {
  return (
    <button
      type="button"
      className="focus-visible:ring-primary/50 flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-2 text-xs font-medium focus:outline-none focus-visible:ring-2"
      style={{ background: bg, color }}
      aria-label={label + " offer"}
    >
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}

// Simple accessible popover/overflow menu (no external dependency) for mobile.
// (Removed unused Menu component to satisfy lint)
