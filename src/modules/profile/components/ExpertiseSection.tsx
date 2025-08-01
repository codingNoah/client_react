import { TrendingUp, User } from "lucide-react";

// Assuming the existence of Shadcn UI components:
// Button: For the "Show all" action.
// You would typically import it like this:
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExpertiseBadge } from "@/components/shared/ExpertiseBadge";
import { getExpertiseDataLabel } from "@/lib/schema/experticeSchema";
import { Card } from "@/components/ui/card";
import { useMemo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";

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
  isLoading = false,
}: {
  expertise?: any;
  isOwner?: boolean;
  isLoading?: boolean;
}) {
  const specialties = [
    "Fix & Flip",
    "Buy & Hold",
    "Novation-F",
    "BRRRR Investors",
    "Wholesalers",
    "Rehabbers",
  ];

  /* ---------- 1. Derive all keys safely ---------- */
  const { dealTypeKeys, roleKey, experienceKey } = useMemo(() => {
    if (!expertise || !expertise.selected_expertise) {
      return {
        dealTypeKeys: [] as string[],
        roleKey: null,
        experienceKey: null,
      };
    }

    const sel = expertise.selected_expertise;
    const data = expertise[sel] ?? {};

    // Deal-type keys
    const dealTypeKeys: string[] = [];
    if (data.deal_type) {
      Object.entries<boolean>(data.deal_type).forEach(([k, v]) => {
        if (v) dealTypeKeys.push(`${sel}.deal_type.${k}`);
      });
    }
    let roleKey = null;
    if (data.role) {
      Object.entries<boolean>(data.role).forEach(([k, v]) => {
        if (v) roleKey = `${sel}.role.${k}`;
      });
    }

    // Single keys
    const experienceKey =
      data.experience != null ? `${sel}.experience.${data.experience}` : null;

    return { dealTypeKeys, roleKey, experienceKey };
  }, [expertise]);

  /* ---------- 2. Loading state ---------- */
  if (isLoading) {
    return (
      <Card className="flex w-full flex-col gap-4 rounded-lg p-4">
        <div className="flex w-full flex-col gap-4">
          <Skeleton className="h-7 w-32 rounded-full" />
          <div className="my-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-4 rounded-xl p-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[50px]" />
                <Skeleton className="h-4 w-[100px]" />
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-xl p-4">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[80px]" />
                <Skeleton className="h-4 w-[120px]" />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-24" />
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-7 w-32 rounded-full" />
              <Skeleton className="h-7 w-40 rounded-full" />
            </div>
          </div>
          <div className="space-y-2">
            <Skeleton className="h-5 w-28" />
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-7 w-24 rounded-full" />
              <Skeleton className="h-7 w-28 rounded-full" />
              <Skeleton className="h-7 w-32 rounded-full" />
            </div>
          </div>
        </div>
      </Card>
    );
  }

  /* ---------- 3. Empty state ---------- */
  if (!expertise || !expertise.selected_expertise) {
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

  const selectedExpertise = expertise.selected_expertise;

  /* ---------- 4. Normal render ---------- */
  return (
    <div className="bg-card text-card-foreground border-border flex w-full flex-col gap-2 rounded-lg p-4">
      <ExpertiseBadge expertise={selectedExpertise} className="text-lg" />

      {/* Role / experience */}
      <div className="my-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="bg-primary/5 flex items-center gap-4 rounded-xl p-4 text-sm">
          <div className="bg-primary/10 rounded-full p-3">
            <User className="text-primary h-6 w-6" />
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Role</p>
            <p className="text-card-foreground">
              {getExpertiseDataLabel(selectedExpertise, roleKey ?? "")}
            </p>
          </div>
        </div>
        <div className="bg-primary/5 flex items-center gap-4 rounded-xl p-4 text-sm">
          <div className="bg-primary/10 rounded-full p-3">
            <TrendingUp className="text-primary h-6 w-6" />
          </div>
          <div>
            <p className="text-muted-foreground">Experience</p>
            <p className="text-card-foreground">
              {getExpertiseDataLabel(selectedExpertise, experienceKey ?? "")}{" "}
              (years)
            </p>
          </div>
        </div>
      </div>

      {/* Deal type */}
      <div className="space-y-1">
        <p className="text-card-foreground text-base font-medium">Deal Type</p>
        <div className="flex items-center justify-between">
          <div className="scrollbar-hide flex max-w-2xl items-center gap-2 overflow-x-auto">
            {dealTypeKeys.slice(0, 2).map((k) => (
              <SpecialtyTag key={k}>
                {getExpertiseDataLabel(selectedExpertise, k)}
              </SpecialtyTag>
            ))}
          </div>
          {dealTypeKeys.length > 2 && (
            <Dialog>
              <form>
                <DialogTrigger asChild>
                  <Button
                    variant="secondary"
                    className="h-auto rounded-full px-4 py-1.5"
                  >
                    Show all
                  </Button>
                </DialogTrigger>
                <DialogContent className="data-[state=open]:!zoom-in-0 data-[state=open]:duration-600 sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Deal Type</DialogTitle>
                  </DialogHeader>

                  <div className="scrollbar-hide flex flex-wrap items-center gap-2 overflow-x-auto">
                    {dealTypeKeys.map((k) => (
                      <SpecialtyTag key={k}>
                        {getExpertiseDataLabel(selectedExpertise, k)}
                      </SpecialtyTag>
                    ))}
                  </div>
                </DialogContent>
              </form>
            </Dialog>
          )}
        </div>
      </div>

      {/* Section for Specialties */}
      <div className="space-y-1">
        <p className="text-card-foreground text-base font-medium">
          Specialties
        </p>
        <div className="flex flex-wrap items-center justify-between">
          <div className="scrollbar-hide flex max-w-2xl items-center gap-2 overflow-x-auto">
            {specialties.slice(0, 2).map((specialty) => (
              <SpecialtyTag key={specialty}>{specialty}</SpecialtyTag>
            ))}
          </div>
          {specialties.length > 2 && (
            <Dialog>
              <form>
                <DialogTrigger asChild>
                  <Button
                    variant="secondary"
                    className="h-auto rounded-full px-4 py-1.5"
                  >
                    Show all
                  </Button>
                </DialogTrigger>
                <DialogContent className="data-[state=open]:!zoom-in-0 data-[state=open]:duration-600 sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Specialties</DialogTitle>
                  </DialogHeader>
                  <div className="scrollbar-hide flex flex-wrap items-center gap-2 overflow-x-auto">
                    {specialties.map((specialty) => (
                      <SpecialtyTag key={specialty}>{specialty}</SpecialtyTag>
                    ))}
                  </div>
                </DialogContent>
              </form>
            </Dialog>
          )}
        </div>
      </div>
    </div>
  );
}
