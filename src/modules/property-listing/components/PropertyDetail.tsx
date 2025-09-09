"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  useEffect,
  useState,
  forwardRef,
  useImperativeHandle,
  useCallback,
} from "react";
import {
  propertyListingSchema,
  type PropertyListingFormValues,
} from "@/modules/property-listing/lib/propertyDetailType";

import {
  APPLIANCE_OPTIONS,
  BASEMENT_OPTIONS,
  BED_BATH_OPTIONS,
  ELECTRIC_SUPPLY_OPTIONS,
  EXTERIOR_MATERIAL_OPTIONS,
  FOUNDATION_OPTIONS,
  FLOORING_OPTIONS,
  HEATING_FUEL_OPTIONS,
  HOA_FREQUENCY_OPTIONS,
  INDOOR_FEATURES_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  ROOF_AGE_OPTIONS,
  WASTE_TYPE_OPTIONS,
  WATER_TYPE_OPTIONS,
  YEAR_BUILT_OPTIONS,
  BATHS_OPTIONS,
  COOLING_OPTIONS,
  HEATING_OPTIONS,
} from "@/modules/property-listing/lib/propertyDetailData";

import { Form } from "@/components/ui/form";
import { FormSelect } from "@/components/shared/form_state/FormSelect";
import { FormMultiSelect } from "@/components/shared/form_state/FormMultiSelect";
import { Card } from "@/components/ui/card";
import { Separator } from "@radix-ui/react-separator";
import { FormInput } from "@/components/shared/form_state/FormInput";
import { FormAnimatedToggle } from "@/components/shared/form_state/FormAnimatedToggle";
import { Button } from "@/components/ui/button";
import { usePageModal } from "../context/PropertyModalContext";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ChevronDown } from "lucide-react";
import type { CorePropertyType } from "@/redux/api/property/propertyTypes";
import { usePropertyCoreUpdateMutation } from "@/redux/api/property/propertyApi";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { usePropertyData } from "../context/usePropertyData";

export interface PropertyDetailHandle {
  submit: () => Promise<void>;
  isSubmitting: boolean;
  hasChanges: boolean; // tracks if form has unsaved changes
}

export const PropertyDetail = forwardRef<
  PropertyDetailHandle,
  { isModal?: boolean; onChangeDirty?: (dirty: boolean) => void }
>(({ isModal, onChangeDirty }, ref) => {
  const { data: propertyCore } = usePropertyData();
  const { openModal } = usePageModal();
  const [updateProperty, { isLoading }] = usePropertyCoreUpdateMutation();
  const form = useForm<PropertyListingFormValues>({
    resolver: zodResolver(propertyListingSchema),
    shouldUnregister: true, // ensures removed (old) fields are purged
    defaultValues: {
      propertyType: propertyCore?.propertyType ?? "",
      propertySize: propertyCore?.propertySize,
      lotSize: propertyCore?.lotSize,
      yearBuilt: propertyCore?.yearBuilt ?? "",
      bedrooms: propertyCore?.bedrooms ?? "",
      bathrooms: propertyCore?.bathrooms ?? "",
      propertyDetails: {
        apn: propertyCore?.propertyDetails?.apn ?? "",
        hoaDues: propertyCore?.propertyDetails?.hoaDues,
        hoaDuesFrequency: propertyCore?.propertyDetails?.hoaDuesFrequency,
        legalDescription: propertyCore?.propertyDetails?.legalDescription,
        subdivisionName: propertyCore?.propertyDetails?.subdivisionName,
        electricSupply: propertyCore?.propertyDetails?.electricSupply ?? "yes",
        wasteType: propertyCore?.propertyDetails?.wasteType ?? "septic",
        waterType: propertyCore?.propertyDetails?.waterType ?? "municipal",
      },
      additionalInfo: {
        interior: {
          appliances: propertyCore?.additionalInfo?.interior?.appliances ?? [],
          basement: propertyCore?.additionalInfo?.interior?.basement,
          flooring: propertyCore?.additionalInfo?.interior?.flooring ?? [],
        },
        utilityDetails: {
          cooling: propertyCore?.additionalInfo?.utilityDetails?.cooling ?? [],
          heating: propertyCore?.additionalInfo?.utilityDetails?.heating ?? [],
          heatingFuel:
            propertyCore?.additionalInfo?.utilityDetails?.heatingFuel ?? [],
        },
        others: {
          indoorFeatures:
            propertyCore?.additionalInfo?.others?.indoorFeatures ?? [],
          exteriorMaterial:
            propertyCore?.additionalInfo?.others?.exteriorMaterial ?? [],
          roofAge: propertyCore?.additionalInfo?.others?.roofAge,
          foundation: propertyCore?.additionalInfo?.others?.foundation,
        },
      },
    },
  });

  // Determine desktop vs mobile/tablet. Desktop is >=1024px. Collapsible only below.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [showDetails, setShowDetails] = useState(true);
  const [showAdditional, setShowAdditional] = useState(true);

  const handleSubmit = useCallback(async () => {
    const raw = form.getValues();
    // Pick only schema-defined keys (defensive in case stale fields linger)
    const {
      propertyType,
      yearBuilt,
      bedrooms,
      bathrooms,
      propertySize,
      lotSize,
      propertyDetails,
      additionalInfo,
    } = raw;

    const payload: Partial<CorePropertyType> = {
      propertyType,
      yearBuilt,
      bedrooms,
      bathrooms,
      propertySize,
      lotSize,
      propertyDetails: propertyDetails ?? {},
      additionalInfo: {
        interior: additionalInfo?.interior ?? {},
        utilityDetails: additionalInfo?.utilityDetails ?? {},
        others: additionalInfo?.others ?? {},
      },
    };

    console.log("Property Core Payload:", payload);

    const result = await updateProperty({
      data: payload,
      id: propertyCore?.propertyID ?? "",
    });
    if (result.error) {
      console.error("Failed to update property:", result.error);
    } else {
      console.log("Property updated successfully:", result.data);
      // Reset dirty state baseline after successful save
      form.reset(raw);
    }
  }, [form, updateProperty, propertyCore?.propertyID]);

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

  // Expose imperative handle to parent
  useImperativeHandle(
    ref,
    () => ({
      submit: handleSubmit,
      isSubmitting: isLoading,
      hasChanges: form.formState.isDirty,
    }),
    [handleSubmit, isLoading, form.formState.isDirty],
  );

  // Notify parent about dirty state changes (for enabling/disabling external save button)
  useEffect(() => {
    onChangeDirty?.(form.formState.isDirty);
  }, [form.formState.isDirty, onChangeDirty]);

  // If property core loads (first time / different property), reset form defaults & clear dirty state
  useEffect(() => {
    if (!propertyCore) return;
    const newDefaults: PropertyListingFormValues = {
      propertyType: propertyCore?.propertyType ?? "",
      propertySize: propertyCore?.propertySize ?? 0,
      lotSize: propertyCore?.lotSize ?? 0,
      yearBuilt: propertyCore?.yearBuilt ?? "",
      bedrooms: propertyCore?.bedrooms ?? "",
      bathrooms: propertyCore?.bathrooms ?? "",
      propertyDetails: {
        apn: propertyCore?.propertyDetails?.apn ?? "",
        hoaDues: propertyCore?.propertyDetails?.hoaDues,
        hoaDuesFrequency: propertyCore?.propertyDetails?.hoaDuesFrequency,
        legalDescription: propertyCore?.propertyDetails?.legalDescription,
        subdivisionName: propertyCore?.propertyDetails?.subdivisionName,
        electricSupply: propertyCore?.propertyDetails?.electricSupply ?? "yes",
        wasteType: propertyCore?.propertyDetails?.wasteType ?? "septic",
        waterType: propertyCore?.propertyDetails?.waterType ?? "municipal",
      },
      additionalInfo: {
        interior: {
          appliances: propertyCore?.additionalInfo?.interior?.appliances ?? [],
          basement: propertyCore?.additionalInfo?.interior?.basement,
          flooring: propertyCore?.additionalInfo?.interior?.flooring ?? [],
        },
        utilityDetails: {
          cooling: propertyCore?.additionalInfo?.utilityDetails?.cooling ?? [],
          heating: propertyCore?.additionalInfo?.utilityDetails?.heating ?? [],
          heatingFuel:
            propertyCore?.additionalInfo?.utilityDetails?.heatingFuel ?? [],
        },
        others: {
          indoorFeatures:
            propertyCore?.additionalInfo?.others?.indoorFeatures ?? [],
          exteriorMaterial:
            propertyCore?.additionalInfo?.others?.exteriorMaterial ?? [],
          roofAge: propertyCore?.additionalInfo?.others?.roofAge,
          foundation: propertyCore?.additionalInfo?.others?.foundation,
        },
      },
    };
    form.reset(newDefaults);
  }, [propertyCore, form]);

  return (
    <Card className={cn("mx-auto w-full p-4", { "border-none": isModal })}>
      <Form {...form}>
        {/* We use a top-level grid to create the two main columns */}
        <div className="flex flex-col gap-2 lg:flex-row">
          {/* Left Column: Property Details */}
          <div className="flex flex-1 flex-col space-y-1">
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
                      name="propertyDetails.apn"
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
                    name="propertyDetails.hoaDues"
                    label="HOA Dues"
                    inputType="currency"
                    placeholder="$"
                  />
                  <FormSelect
                    control={form.control}
                    name="propertyDetails.hoaDuesFrequency"
                    label="HOA Frequency"
                    options={HOA_FREQUENCY_OPTIONS}
                    placeholder="Select"
                  />
                </div>
                <FormInput
                  control={form.control}
                  name="propertyDetails.legalDescription"
                  label="Legal Description"
                  inputType="textarea"
                  placeholder="Enter legal description"
                />
                <FormInput
                  control={form.control}
                  name="propertyDetails.subdivisionName"
                  label="Subdivision Name"
                  inputType="textarea"
                  placeholder="Enter subdivision name"
                />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <FormAnimatedToggle
                    control={form.control}
                    name="propertyDetails.wasteType"
                    options={WASTE_TYPE_OPTIONS}
                    label="Waste Type"
                  />
                  <FormAnimatedToggle
                    control={form.control}
                    name="propertyDetails.waterType"
                    options={WATER_TYPE_OPTIONS}
                    label="Water Type"
                  />
                  <FormAnimatedToggle
                    control={form.control}
                    name="propertyDetails.electricSupply"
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
          <div className="flex flex-1 flex-col space-y-1">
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
                    name="additionalInfo.interior.appliances"
                    label="Appliances"
                    options={APPLIANCE_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                  <FormSelect
                    control={form.control}
                    name="additionalInfo.interior.basement"
                    label="Basement"
                    options={BASEMENT_OPTIONS}
                    placeholder="Select"
                  />
                </div>
                <FormMultiSelect
                  control={form.control}
                  name="additionalInfo.interior.flooring"
                  label="Flooring"
                  options={FLOORING_OPTIONS}
                  placeholder="Select"
                  collapseSelections
                />

                <h3 className="text-base">Utility Details</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormMultiSelect
                    control={form.control}
                    name="additionalInfo.utilityDetails.cooling"
                    label="Cooling"
                    options={COOLING_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                  <FormMultiSelect
                    control={form.control}
                    name="additionalInfo.utilityDetails.heating"
                    label="Heating"
                    options={HEATING_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                </div>
                <FormMultiSelect
                  control={form.control}
                  name="additionalInfo.utilityDetails.heatingFuel"
                  label="Heating Fuel"
                  options={HEATING_FUEL_OPTIONS}
                  placeholder="Select"
                  collapseSelections
                />

                <h3 className="text-base">Others</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormMultiSelect
                    control={form.control}
                    name="additionalInfo.others.indoorFeatures"
                    label="Indoor Features"
                    options={INDOOR_FEATURES_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                  <FormMultiSelect
                    control={form.control}
                    name="additionalInfo.others.exteriorMaterial"
                    label="Exterior Material"
                    options={EXTERIOR_MATERIAL_OPTIONS}
                    placeholder="Select"
                    collapseSelections
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormSelect
                    control={form.control}
                    name="additionalInfo.others.roofAge"
                    label="Roof Age"
                    options={ROOF_AGE_OPTIONS}
                    placeholder="Select"
                  />
                  <FormSelect
                    control={form.control}
                    name="additionalInfo.others.foundation"
                    label="Foundation"
                    options={FOUNDATION_OPTIONS}
                    placeholder="Select"
                  />
                </div>
              </div>
            </div>

            <div className="mt-auto flex w-full justify-end align-bottom">
              <LoadingButton
                disabled={!form.formState.isDirty}
                isLoading={isLoading}
                type="button"
                onClick={handleSubmit}
              >
                Save Changes
              </LoadingButton>
            </div>
          </div>
        </div>
      </Form>
    </Card>
  );
});

PropertyDetail.displayName = "PropertyDetail";
