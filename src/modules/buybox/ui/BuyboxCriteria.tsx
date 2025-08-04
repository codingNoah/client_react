"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { AnimatedToggle } from "@/components/shared/AnimatedToggle";
import { useEffect, useState } from "react";

// --- Reusable Helper Components ---

// Wrapper for each form section with a label
const FormSection = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-2">
    <Label className="text-muted-foreground text-sm font-medium">{title}</Label>
    {children}
  </div>
);

// Custom styled Toggle Group Item for selections like HOA, Rehab, etc.
const CustomToggleItem = React.forwardRef<
  React.ElementRef<typeof ToggleGroupItem>,
  React.ComponentPropsWithoutRef<typeof ToggleGroupItem> & {
    selectedClassName?: string;
  }
>(({ className, selectedClassName, ...props }, ref) => (
  <ToggleGroupItem
    ref={ref}
    className={cn(
      "bg-card text-muted-foreground ring-offset-background hover:bg-muted hover:text-muted-foreground focus-visible:ring-ring rounded-md border px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
      "data-[state=on]:bg-accent data-[state=on]:text-accent-foreground data-[state=on]:border-primary/50",
      selectedClassName, // Allow custom overrides for selected state
      className,
    )}
    {...props}
  />
));
CustomToggleItem.displayName = "CustomToggleItem";

// --- Main Buy Box Criteria Component ---

export function BuyBoxCriteria() {
  const [dealType, setDealType] = useState("cash");
  useEffect(() => {
    if (!["cash", "creative"].includes(dealType)) {
      setDealType("cash");
    }
  }, [dealType]);
  const dealTypeOptions = [
    { value: "cash", label: "Cash" },
    { value: "creative", label: "Creative" },
  ];
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
      {/* === Deal Type === */}
      <div className="md:col-span-2">
        <FormSection title="Deal Type">
          {/* This simulates the smooth animated toggle */}
          <AnimatedToggle
            options={dealTypeOptions}
            value={dealType}
            onChange={setDealType}
          />
          <p className="mt-2 text-sm text-gray-500">
            Selected Deal Type: {dealType}
          </p>
        </FormSection>
      </div>

      {/* === Location === */}
      <div className="md:col-span-2">
        <FormSection title="Location">
          <div className="bg-muted flex flex-wrap gap-2 rounded-lg p-3">
            <Badge variant="secondary" className="bg-accent p-2">
              New York, NY ({dealType === "cash" ? "Cash" : "Creative"})
            </Badge>
            <Badge variant="secondary" className="bg-accent p-2">
              Houston, TX ({dealType === "cash" ? "Cash" : "Creative"})
            </Badge>
            <Badge variant="secondary" className="bg-accent p-2">
              Jacksonville, FL ( {dealType === "cash" ? "Cash" : "Creative"})
            </Badge>
          </div>
        </FormSection>
      </div>

      {/* === Property Type & Price Range === */}
      <FormSection title="Property Type">
        <Select defaultValue="single-family">
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="single-family">Single Family</SelectItem>
          </SelectContent>
        </Select>
      </FormSection>
      <FormSection title="Property Price Range">
        <div className="flex items-center gap-2">
          <EnhancedInput defaultValue="$ 20,000.00" />
          <span className="text-muted-foreground">to</span>
          <EnhancedInput defaultValue="$ 400,000.00" />
        </div>
      </FormSection>
      {dealType === "creative" && (
        <>
          <FormSection title="Entry Fee (Excludes Closing Costs)">
            <div className="flex items-center gap-2">
              <EnhancedInput defaultValue="$ 0" />
              <span className="text-muted-foreground">to</span>
              <EnhancedInput defaultValue="$ 50,000" />
            </div>
          </FormSection>

          <div className="flex items-center gap-2">
            <FormSection title="Max Entry Fee  %">
              <EnhancedInput defaultValue="> 10 %" />
            </FormSection>
            <FormSection title="Cash on Cash %">
              <EnhancedInput defaultValue="> 10 %" />
            </FormSection>
          </div>
        </>
      )}

      {/* === Year Built & HOA === */}
      <FormSection title="Year Built">
        <div className="flex items-center gap-2">
          <Select defaultValue="1970">
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1970">1970</SelectItem>
              <SelectItem value="1975">1975</SelectItem>
              <SelectItem value="1980">1980</SelectItem>
              <SelectItem value="1985">1985</SelectItem>
              <SelectItem value="1990">1990</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-muted-foreground">to</span>
          <Select defaultValue="2025">
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2020">2020</SelectItem>
              <SelectItem value="2015">2015</SelectItem>
              <SelectItem value="2010">2010</SelectItem>
              <SelectItem value="2005">2005</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </FormSection>

      <FormSection title="Home Owners Association">
        <ToggleGroup
          type="single"
          defaultValue="any"
          className="flex w-full flex-wrap gap-2"
        >
          <CustomToggleItem
            className="w-fit min-w-fit flex-1 shrink-0"
            value="yes"
          >
            Yes
          </CustomToggleItem>
          <CustomToggleItem
            className="w-fit min-w-fit flex-1 shrink-0"
            value="no"
          >
            No
          </CustomToggleItem>
          <CustomToggleItem
            className="w-fit min-w-fit flex-1 shrink-0"
            value="any"
          >
            Any
          </CustomToggleItem>
        </ToggleGroup>
      </FormSection>

      {/* === Beds & Baths === */}
      <FormSection title="Beds">
        <div className="flex items-center gap-2">
          <Select defaultValue="3">
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">3</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-muted-foreground">to</span>
          <Select defaultValue="6+">
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6+">6+</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </FormSection>
      <FormSection title="Baths">
        <div className="flex items-center gap-2">
          <Select defaultValue="1">
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-muted-foreground">to</span>
          <Select defaultValue="6+">
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6+">6+</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </FormSection>

      {/* === Property & Lot Size === */}
      <FormSection title="Property (SqFt)">
        <div className="flex items-center gap-2">
          <EnhancedInput defaultValue="750" />
          <span className="text-muted-foreground">to</span>
          <EnhancedInput defaultValue="3,500" />
        </div>
      </FormSection>
      <FormSection title="Lot Size (SqFt)">
        <div className="flex items-center gap-2">
          <EnhancedInput defaultValue="2,000" />
          <span className="text-muted-foreground">to</span>
          <EnhancedInput defaultValue="43,560" />
        </div>
      </FormSection>

      {/* === Rehab Level === */}
      <div className="md:col-span-2">
        <FormSection title="Rehab Level">
          <ToggleGroup
            type="multiple"
            defaultValue={["light", "gut"]}
            className="flex flex-wrap gap-2"
          >
            <CustomToggleItem
              className="w-fit min-w-fit shrink-0"
              value="turnkey"
            >
              Turnkey
            </CustomToggleItem>
            <CustomToggleItem
              className="w-fit min-w-fit shrink-0"
              value="light"
            >
              Light
            </CustomToggleItem>
            <CustomToggleItem
              className="w-fit min-w-fit shrink-0"
              value="medium"
            >
              Medium
            </CustomToggleItem>
            <CustomToggleItem
              className="w-fit min-w-fit shrink-0"
              value="heavy"
            >
              Heavy
            </CustomToggleItem>
            <CustomToggleItem className="w-fit min-w-fit shrink-0" value="gut">
              Gut
            </CustomToggleItem>
            <CustomToggleItem
              className="w-fit min-w-fit shrink-0"
              value="tear-down"
            >
              Tear Down
            </CustomToggleItem>
          </ToggleGroup>
        </FormSection>
      </div>

      {/* === Exit Strategies === */}
      <div className="md:col-span-2">
        <FormSection title="Exit Strategies">
          <div className="bg-muted-foreground/10 rounded-lg p-3">
            <ToggleGroup
              type="multiple"
              defaultValue={["mid-term", "sober-living"]}
              className="flex flex-row flex-wrap gap-2"
            >
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="fix-flip"
              >
                Fix & Flip
              </CustomToggleItem>
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="short-term"
              >
                Short Term Rental
              </CustomToggleItem>
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="mid-term"
              >
                Mid Term Rental
              </CustomToggleItem>
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="long-term"
              >
                Long Term Rental
              </CustomToggleItem>
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="co-living"
              >
                Co-living
              </CustomToggleItem>
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="wrap"
              >
                Wrap
              </CustomToggleItem>
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="section-8"
              >
                Section 8
              </CustomToggleItem>
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="novation"
              >
                Novation
              </CustomToggleItem>
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="sober-living"
              >
                Sober Living
              </CustomToggleItem>
              <CustomToggleItem
                className="w-fit min-w-fit shrink-0"
                value="group-home"
              >
                Group Home
              </CustomToggleItem>
            </ToggleGroup>
          </div>
        </FormSection>
      </div>

      {/* === Occupancy at Closing === */}
      <div className="md:col-span-2">
        <FormSection title="Occupancy at Closing">
          <ToggleGroup
            type="single"
            defaultValue="any"
            className="flex w-full flex-wrap gap-2"
          >
            <CustomToggleItem
              className="w-fit min-w-fit flex-1 shrink-0"
              value="vacant"
            >
              Vacant
            </CustomToggleItem>
            <CustomToggleItem
              className="w-fit min-w-fit flex-1 shrink-0"
              value="occupied"
            >
              Occupied
            </CustomToggleItem>
            <CustomToggleItem
              className="w-fit min-w-fit flex-1 shrink-0"
              value="any"
            >
              Any
            </CustomToggleItem>
          </ToggleGroup>
        </FormSection>
      </div>

      {/* === Switches === */}
      <div className="pt-4 md:col-span-2">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="fire-damaged" className="text-muted-foreground">
              Fire Damaged
            </Label>
            <Switch
              id="fire-damaged"
              defaultChecked={true}
              className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="flood-damaged" className="text-muted-foreground">
              Flood Damaged
            </Label>
            <Switch
              id="flood-damaged"
              defaultChecked={true}
              className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="solar-panels" className="text-muted-foreground">
              Solar Panels
            </Label>
            <Switch
              id="solar-panels"
              defaultChecked={false}
              className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="swimming-pool" className="text-muted-foreground">
              Swimming Pool
            </Label>
            <Switch
              id="swimming-pool"
              defaultChecked={true}
              className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="flood-zone" className="text-muted-foreground">
              Flood Zone
            </Label>
            <Switch
              id="flood-zone"
              defaultChecked={false}
              className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
            />
          </div>
          <div className="flex items-center justify-between">
            <Label
              htmlFor="foundation-issues"
              className="text-muted-foreground"
            >
              Foundation Issues
            </Label>
            <Switch
              id="foundation-issues"
              defaultChecked={true}
              className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
