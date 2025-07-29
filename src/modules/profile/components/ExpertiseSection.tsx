import { TrendingUp, User } from "lucide-react";

// Assuming the existence of Shadcn UI components:
// Button: For the "Show all" action.
// You would typically import it like this:
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExpertiseBadge } from "@/components/shared/ExpertiseBadge";
import type { TExpertiseSchema } from "@/lib/schema/experticeSchema";
import { Card } from "@/components/ui/card";

// For this example, we'll create a placeholder Button component
// that mimics the props and styling of a Shadcn button.

// Helper component for the blue tags to keep the code DRY
const SpecialtyTag = ({ children }: { children: React.ReactNode }) => (
  <Badge className="bg-primary/10 text-primary rounded-full text-sm">
    {children}
  </Badge>
);

export function ExpertiseSection({
  expertise,
  isOwner = true,
}: {
  expertise?: any;
  isOwner?: boolean;
}) {
  const dealTypes = ["Creative Finance", "On-Market / MLS"];
  const specialties = ["Fix & Flip", "Buy & Hold", "Novation-F"];

  if (!expertise) {
    //Expertise is Not set, empty state
    return (
      <Card className="flex w-full max-w-xl flex-col items-center justify-center gap-4 rounded-lg p-4">
        <p className="text-muted-foreground">Expertise not set</p>
        {isOwner && (
          <>
            <Button
              variant="secondary"
              className="h-auto rounded-full px-4 py-1.5"
            >
              Set your expertise
            </Button>
            <p className="text-muted-foreground text-center text-sm">
              Please set your expertise to help us match you with the right
              opportunities.
            </p>
          </>
        )}
      </Card>
    );
  }
  const selected_expertise = expertise.selected_expertise;
  //check if selected_expertise exists in the expertise object as keys
  if (
    selected_expertise &&
    Object.keys(expertise).includes(selected_expertise)
  ) {
    const expertiseData = expertise[selected_expertise];
    const role = expertiseData?.role;
    const experience = expertiseData?.experience;
    const dealType = expertiseData?.deal_type;
  }
  return (
    <div className="bg-card text-card-foreground border-border flex w-full max-w-xl flex-col gap-2 rounded-lg p-4">
      <ExpertiseBadge expertise="disposition" className="text-lg" />

      {/* This grid holds the two top-level info boxes for Role and Experience. */}
      <div className="my-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/*
          Each info box is a nested surface. Using `bg-background` makes it visually distinct
          from the parent `bg-card`, creating a layered effect as per the design philosophy.
        */}
        <div className="bg-primary/5 flex items-center gap-4 rounded-xl p-4 text-sm">
          <div className="bg-primary/10 rounded-full p-3">
            <User className="text-primary h-6 w-6" />
          </div>
          <div>
            {/* `text-muted-foreground` is used for supplementary labels that describe the main data. */}
            <p className="text-muted-foreground text-sm">Role</p>
            <p className="text-card-foreground">Disposition Manager</p>
          </div>
        </div>

        <div className="bg-primary/5 flex items-center gap-4 rounded-xl p-4 text-sm">
          <div className="bg-primary/10 rounded-full p-3">
            <TrendingUp className="text-primary h-6 w-6" />
          </div>
          <div>
            <p className="text-muted-foreground">Experience</p>
            <p className="text-card-foreground">2 (years)</p>
          </div>
        </div>
      </div>

      {/* Section for Deal Types */}
      <div className="space-y-1">
        <p className="text-card-foreground text-base font-medium">Deal Type</p>
        <div className="flex flex-wrap items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {dealTypes.map((type) => (
              <SpecialtyTag key={type}>{type}</SpecialtyTag>
            ))}
          </div>
          {/*
            This is a secondary action, less important than a primary "Save" or "Submit".
            Therefore, it correctly uses the `secondary` variant.
          */}
          <Button
            variant="secondary"
            className="h-auto rounded-full px-4 py-1.5"
          >
            Show all
          </Button>
        </div>
      </div>

      {/* Section for Specialties */}
      <div className="space-y-1">
        <p className="text-card-foreground text-base font-medium">
          Specialties
        </p>
        <div className="flex flex-wrap items-center justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {specialties.map((specialty) => (
              <SpecialtyTag key={specialty}>{specialty}</SpecialtyTag>
            ))}
          </div>
          <Button
            variant="secondary"
            className="h-auto rounded-full px-4 py-1.5"
          >
            Show all
          </Button>
        </div>
      </div>
    </div>
  );
}
