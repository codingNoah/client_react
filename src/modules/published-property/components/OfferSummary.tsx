import { UserCard } from "@/components/shared/UserCard";
import { ChevronDown, Check, X, Undo2, Lock } from "lucide-react";

export default function OfferSummary() {
  return (
    <div className="flex flex-col gap-4 rounded-lg border p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="text-foreground flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span>Offers</span>
          <ChevronDown className="text-muted-foreground h-4 w-4" />
          <Lock className="text-muted-foreground h-4 w-4" />
        </div>
        <button type="button" className="text-primary text-sm font-medium">
          View all
        </button>
      </div>
      <div className="flex flex-col gap-4">
        {/* Offer Row With Actions */}
        {Array.from({ length: 3 }).map((_, index) => {
          return (
            <div
              className="group bg-muted/40 flex items-center gap-4 rounded-lg border px-5 py-4"
              key={index}
            >
              <UserCard
                name="Annette Black"
                location="Vermont VT"
                profilePicture="/src/assets/profile-1.jpg"
                size="sm"
              />
              <div className="ml-auto flex items-center gap-6">
                <span className="text-lg font-semibold tracking-tight">
                  $178,000
                </span>
                <div className="animate-fade-in animate-in hidden items-center gap-3 group-hover:flex">
                  <button
                    className="flex h-10 w-10 items-center justify-center rounded-full"
                    style={{ background: "#E6F6E9" }}
                    aria-label="Accept Offer"
                  >
                    <Check className="h-5 w-5" style={{ color: "#1D7A33" }} />
                  </button>
                  <button
                    className="flex h-10 w-10 items-center justify-center rounded-full"
                    style={{ background: "#F9E5E5" }}
                    aria-label="Decline Offer"
                  >
                    <X className="h-5 w-5" style={{ color: "#B3261E" }} />
                  </button>
                  <button
                    className="flex h-10 w-10 items-center justify-center rounded-full"
                    style={{ background: "#E0EAFF" }}
                    aria-label="Counter Offer"
                  >
                    <Undo2 className="h-5 w-5" style={{ color: "#0A58F5" }} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
