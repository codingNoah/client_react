"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  propertyListingSchema,
  type PropertyListingFormValues,
} from "@/modules/property-listing/libs/type";

import {
  APPLIANCE_OPTIONS,
  BASEMENT_OPTIONS,
  BED_BATH_OPTIONS,
  COOLING_OPTIONS,
  EXTERIOR_MATERIAL_OPTIONS,
  FLOORING_OPTIONS,
  HEATING_FUEL_OPTIONS,
  HEATING_OPTIONS,
  HOA_FREQUENCY_OPTIONS,
  INDOOR_FEATURES_OPTIONS,
  PROPERTY_TYPE_OPTIONS,
  YEAR_BUILT_OPTIONS,
} from "@/modules/property-listing/libs/data";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { FormSelect } from "@/components/shared/FormSelect";
import { FormMultiSelect } from "@/components/shared/FormMultiSelect";
import { Card } from "@/components/ui/card";
import { Separator } from "@radix-ui/react-separator";
import { FormInput } from "@/components/shared/FormInput";

export function PropertyDetail() {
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
    },
  });

  return (
    <Card className="bg-muted mx-auto w-full border-none p-4">
      <Form {...form}>
        {/* We use a top-level grid to create the two main columns */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-4">
          {/* Left Column: Property Details */}
          <div className="space-y-4">
            <h2 className="text-base">Property Details</h2>

            <Card className="border-none p-4">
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
              <div className="grid grid-cols-4 gap-4">
                <FormSelect
                  control={form.control}
                  name="bedrooms"
                  label="Bedroom"
                  className="bg-input/20 col-span-1"
                  options={BED_BATH_OPTIONS}
                  placeholder="Select"
                />
                <FormSelect
                  control={form.control}
                  name="bathrooms"
                  label="Bathroom"
                  className="bg-input/20 col-span-1"
                  options={BED_BATH_OPTIONS}
                  placeholder="Select"
                />
                <div className="col-span-2">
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
                  label="&nbsp;" // Empty label for alignment
                  options={HOA_FREQUENCY_OPTIONS}
                  placeholder="Select"
                />
              </div>
            </Card>
            <Card className="gap-4 space-y-4 border-none p-4">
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
            </Card>
          </div>

          {/* Right Column: Additional Informations */}
          <div className="space-y-4">
            <h2 className="text-base">Additional Informations</h2>
            {/* Interior Section */}
            <Card className="flex rounded-md p-4">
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
            </Card>

            {/* Utility Details Section */}
            <Card className="flex flex-col gap-4 rounded-md border-none p-4">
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
            </Card>

            {/* Others Section */}
            <Card className="flex flex-col gap-4 rounded-md bg-none p-4">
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
            </Card>
          </div>
        </div>
      </Form>
    </Card>
  );
}
