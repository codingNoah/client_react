"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import {
  propertyListingSchema,
  type PropertyListingFormValues,
} from "@/modules/property-listing/lib/propertyDetailType";

import {
  APPLIANCE_OPTIONS,
  BASEMENT_OPTIONS,
  BED_BATH_OPTIONS,
  COOLING_OPTIONS,
  ELECTRIC_SUPPLY_OPTIONS,
  EXTERIOR_MATERIAL_OPTIONS,
  FOUNDATION_OPTIONS,
  FLOORING_OPTIONS,
  HEATING_FUEL_OPTIONS,
  HEATING_OPTIONS,
  HOA_FREQUENCY_OPTIONS,
  INDOOR_FEATURES_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  ROOF_AGE_OPTIONS,
  WASTE_TYPE_OPTIONS,
  WATER_TYPE_OPTIONS,
  YEAR_BUILT_OPTIONS,
  BATHS_OPTIONS,
} from "@/modules/property-listing/lib/propertyDetailData";

import { Form } from "@/components/ui/form";
import { FormSelect } from "@/components/shared/FormSelect";
import { FormMultiSelect } from "@/components/shared/FormMultiSelect";
import { Card } from "@/components/ui/card";
import { Separator } from "@radix-ui/react-separator";
import { FormInput } from "@/components/shared/FormInput";
import { FormAnimatedToggle } from "@/components/shared/FormAnimatedToggle";
import { Button } from "@/components/ui/button";
import { usePageModal } from "../context/PropertyModalContext";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ChevronDown } from "lucide-react";

export function PropertyDetail({ isModal }: { isModal?: boolean }) {
  const { openModal } = usePageModal();
  const form = useForm<PropertyListingFormValues>({
    resolver: zodResolver(propertyListingSchema),
    defaultValues: {
      // Initialize all fields to avoid uncontrolled component warnings
      propertyType: undefined,
      yearBuilt: undefined,
      bedrooms: undefined,
      bathrooms: undefined,
      apn: "",
      propertySize: undefined,
      lotSize: undefined,
      hoaDues: undefined,
      hoaDuesFrequency: undefined,
      legalDescription: "",
      subdivisionName: "",
      appliances: [],
      basement: undefined,
      flooring: [],
      cooling: [],
      heating: [],
      heatingFuel: [],
      indoorFeatures: [],
      exteriorMaterial: [],
      roofAge: undefined,
      foundation: undefined,
      electricSupply: "yes",
      wasteType: "septic",
      waterType: "municipal",
    },
  });

  // Determine desktop vs mobile/tablet. Desktop is >=1024px. Collapsible only below.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [showDetails, setShowDetails] = useState(true);
  const [showAdditional, setShowAdditional] = useState(true);

  // When switching to mobile/tablet, collapse by default. On desktop always expand.
  useEffect(() => {
    if (isDesktop) {
      setShowDetails(true);
      setShowAdditional(true);
    } else {
      setShowDetails(false);
      setShowAdditional(false);
    }
  }, [isDesktop]);

  const HeaderButton = ({
    title,
    onToggle,
    open,
    rightContent,
    className,
  }: {
    title: string;
    onToggle: () => void;
    open: boolean;
    rightContent?: React.ReactNode;
    className?: string;
  }) => (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "group flex w-full items-center justify-between gap-2 py-1 text-left",
        // Only show pointer / toggle affordance on mobile/tablet
        !isDesktop && "cursor-pointer",
        className,
      )}
      // Disable toggle interaction visually on desktop
    >
      <span className="text-base font-medium">{title}</span>
      <div className="flex items-center gap-2">
        {rightContent}
        {/* Chevron only on mobile/tablet */}
        {!isDesktop && (
          <ChevronDown
            className={cn(
              "h-4 w-4 transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        )}
      </div>
    </button>
  );

  return (
    <Card className={cn("mx-auto w-full p-4", { "border-none": isModal })}>
      <Form {...form}>
        {/* We use a top-level grid to create the two main columns */}
        <div className="flex flex-col gap-2 lg:flex-row">
          {/* Left Column: Property Details */}
          <div className="flex-1 space-y-1">
            <HeaderButton
              title="Property Details"
              onToggle={() => !isDesktop && setShowDetails((p) => !p)}
              open={showDetails}
              rightContent={
                !isModal && (
                  <Button
                    variant={"secondary"}
                    size="sm"
                    onClick={() => {
                      console.log("Open property detail modal");
                      openModal("property-detail");
                    }}
                    className="hidden sm:inline-flex"
                  >
                    More Details
                  </Button>
                )
              }
            />
            <div
              className={cn(
                "grid origin-top transition-all duration-200",
                showDetails
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="space-y-1 overflow-hidden pt-1">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormSelect
                    control={form.control}
                    name="propertyType"
                    label="Property Type"
                    options={PROPERTY_TYPE_OPTIONS}
                    placeholder="Select"
                  />
                  <FormSelect
                    control={form.control}
                    name="yearBuilt"
                    label="Year Built"
                    options={YEAR_BUILT_OPTIONS}
                    placeholder="Select"
                  />
                </div>
                <div className="grid grid-cols-4 grid-rows-2 gap-4 xl:grid-rows-1">
                  <div className="col-span-2 lg:col-span-1">
                    <FormSelect
                      control={form.control}
                      name="bedrooms"
                      label="Bedroom"
                      className="bg-input/20 :col-span-1 col-span-2"
                      options={BED_BATH_OPTIONS}
                      placeholder="Select"
                    />
                  </div>
                  <div className="col-span-2 lg:col-span-1">
                    <FormSelect
                      control={form.control}
                      name="bathrooms"
                      label="Bathroom"
                      className="bg-input/20"
                      options={BATHS_OPTIONS}
                      placeholder="Select"
                    />
                  </div>
                  <div className="col-span-4 lg:col-span-2">
                    <FormInput
                      control={form.control}
                      name="apn"
                      label="APN"
                      inputType="text"
                      placeholder="Enter APN"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormInput
                    control={form.control}
                    name="propertySize"
                    label="Property Size (Sqft)"
                    inputType="number"
                    placeholder="Enter size in sqft"
                  />
                  <FormInput
                    control={form.control}
                    name="lotSize"
                    label="Lot size (Sqft)"
                    inputType="number"
                    placeholder="Enter size in sqft"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <FormInput
                    control={form.control}
                    name="hoaDues"
                    label="HOA Dues"
                    inputType="currency"
                    placeholder="$"
                  />
                  <FormSelect
                    control={form.control}
                    name="hoaDuesFrequency"
                    label="HOA Frequency"
                    options={HOA_FREQUENCY_OPTIONS}
                    placeholder="Select"
                  />
                </div>
                <FormInput
                  control={form.control}
                  name="legalDescription"
                  label="Legal Description"
                  inputType="textarea"
                  placeholder="Enter legal description"
                />
                <FormInput
                  control={form.control}
                  name="subdivisionName"
                  label="Subdivision Name"
                  inputType="textarea"
                  placeholder="Enter subdivision name"
                />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <FormAnimatedToggle
                    control={form.control}
                    name="wasteType"
                    options={WASTE_TYPE_OPTIONS}
                    label="Waste Type"
                  />
                  <FormAnimatedToggle
                    control={form.control}
                    name="waterType"
                    options={WATER_TYPE_OPTIONS}
                    label="Water Type"
                  />
                  <FormAnimatedToggle
                    control={form.control}
                    name="electricSupply"
                    options={ELECTRIC_SUPPLY_OPTIONS}
                    label="Electric Supply"
                  />
                </div>
              </div>
            </div>
          </div>

          <Separator
            orientation={isDesktop ? "vertical" : "horizontal"}
            className="mx-2 h-[1px] bg-gray-300 lg:h-auto lg:w-[1px]"
          />

          {/* Right Column: Additional Informations */}
          <div className="flex-1 space-y-1">
            <HeaderButton
              title="Additional Informations"
              onToggle={() => !isDesktop && setShowAdditional((p) => !p)}
              open={showAdditional}
            />
            <div
              className={cn(
                "grid origin-top transition-all duration-200",
                showAdditional
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="space-y-1 overflow-hidden pt-1">
                <h3 className="text-base">Interior</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormMultiSelect
                    control={form.control}
                    name="appliances"
                    label="Appliances"
                    options={APPLIANCE_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                  <FormSelect
                    control={form.control}
                    name="basement"
                    label="Basement"
                    options={BASEMENT_OPTIONS}
                    placeholder="Select"
                  />
                </div>
                <FormMultiSelect
                  control={form.control}
                  name="flooring"
                  label="Flooring"
                  options={FLOORING_OPTIONS}
                  placeholder="Select"
                  collapseSelections
                />

                <h3 className="text-base">Utility Details</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormMultiSelect
                    control={form.control}
                    name="cooling"
                    label="Cooling"
                    options={COOLING_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                  <FormMultiSelect
                    control={form.control}
                    name="heating"
                    label="Heating"
                    options={HEATING_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                </div>
                <FormMultiSelect
                  control={form.control}
                  name="heatingFuel"
                  label="Heating Fuel"
                  options={HEATING_FUEL_OPTIONS}
                  placeholder="Select"
                  collapseSelections
                />

                <h3 className="text-base">Others</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormMultiSelect
                    control={form.control}
                    name="indoorFeatures"
                    label="Indoor Features"
                    options={INDOOR_FEATURES_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                  <FormMultiSelect
                    control={form.control}
                    name="exteriorMaterial"
                    label="Exterior Material"
                    options={EXTERIOR_MATERIAL_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormSelect
                    control={form.control}
                    name="roofAge"
                    label="Roof Age"
                    options={ROOF_AGE_OPTIONS}
                    placeholder="Select"
                  />
                  <FormSelect
                    control={form.control}
                    name="foundation"
                    label="Foundation"
                    options={FOUNDATION_OPTIONS}
                    placeholder="Select"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Form>
    </Card>
  );
}
