"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EnhancedInput } from "@/components/shared/enhanced-input";
import { AnimatedToggle } from "@/components/shared/animated-toggle";
import { MapPin, Search, Sparkles } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import MapImage from "@/assets/map.png"; // Assuming you have a MapImage component
import { Link, useNavigate } from "react-router";
import { useCreatePropertyMutation } from "@/redux/api/property/propertyApi";
import { LoadingButton } from "@/components/shared/LoadingButton";

export default function PropertyListingInitialPage() {
  const [dealType, setDealType] = useState<string>("cash");
  const [creativeType, setCreativeType] = useState<string>("subject_to");
  //navigate user using react router
  const navigate = useNavigate();

  const [createProperty, { isLoading: isPropertyLoading }] =
    useCreatePropertyMutation();
  async function handleCreate() {
    await createProperty({
      city: "Dallas",
      dealType: "cash",
      state: "TX",
      street: "123 Main St",
      zipCode: "75201",
      location: "123 Main St, Dallas, TX 75201",
    });
    navigate("/properties/add/id");
  }

  return (
    <Card className="h-full flex-1 p-6">
      {/* Top header row */}

      {/* Main grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left form area */}
        <div className="col-span-12 lg:col-span-7">
          <div className="mb-6 flex flex-col items-start justify-between gap-4 lg:flex-row">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Submit a Property
              </h1>
              <p className="text-muted-foreground mt-1 max-w-[520px] text-sm">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris
                non mollis orci.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="secondary" className="gap-2">
                <Sparkles className="h-4 w-4" /> Get AI Assistance
              </Button>
              <Button>Upload Contract</Button>
            </div>
          </div>
          <h2 className="text-xl font-semibold">Location</h2>
          <div className="mt-4 space-y-5">
            {/* Address search */}
            <EnhancedInput
              placeholder="Enter property address"
              leftElement={<MapPin className="h-4 w-4 text-red-500" />}
              rightElement={<Search className="h-4 w-4" />}
              showLeftSeparator
              showRightSeparator
              containerClassName="h-12"
              className="text-base"
            />
            <div className="space-y-2">
              <div className="text-foreground text-sm font-medium">
                Deal type
              </div>
              <AnimatedToggle
                options={[
                  { value: "cash", label: "Cash" },
                  { value: "creative", label: "Creative" },
                ]}
                value={dealType}
                onChange={setDealType}
                className="max-w-[280px]"
              />
            </div>
            {dealType === "creative" && (
              <div className="space-y-2">
                <div className="text-foreground text-sm font-medium">
                  Creative Structure
                </div>
                <AnimatedToggle
                  options={[
                    { value: "subject_to", label: "Subject To" },
                    { value: "hybrid", label: "Hybrid" },
                    { value: "seller_finance", label: "Seller Finance" },
                  ]}
                  value={creativeType}
                  onChange={setCreativeType}
                  className="max-w-[520px]"
                />
              </div>
            )}
          </div>
        </div>
        {/* Right map area */}
        <div className="col-span-12 lg:col-span-5">
          <div className="bg-muted/30 rounded-xl border p-1">
            <div className="aspect-[16/10] overflow-hidden rounded-lg">
              {/* Placeholder map image */}
              <img
                src={MapImage}
                alt="Map placeholder"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
      {/* Footer actions */}
      <div className="flex items-center justify-end gap-3">
        <Button variant="secondary">Cancel</Button>

        <LoadingButton
          onClick={handleCreate}
          isLoading={isPropertyLoading}
          loadingText="Creating"
        >
          Continue
        </LoadingButton>
      </div>
    </Card>
  );
}
