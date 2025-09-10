"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { AnimatedToggle } from "@/components/shared/AnimatedToggle";
import { MapPin, Search, Sparkles } from "lucide-react";
import { useRef, useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
// Map placeholder is replaced dynamically when Google Maps loads
import { useNavigate } from "react-router";
import { useCreatePropertyMutation } from "@/redux/api/property/propertyApi";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { useGoogleMaps } from "@/hooks/useGoogleMaps";
import { usePlacesAutocomplete } from "@/hooks/usePlacesAutocomplete";
import { buildLocationString } from "@/lib/maps/address";
import type { ParsedAddress } from "@/lib/maps/address";
import { PropertyMap } from "@/components/maps/PropertyMap";
import { useApiMutation } from "@/hooks/useApiMutation";

export default function PropertyListingInitialPage() {
  const [dealType, setDealType] = useState<string>("cash");
  const [creativeType, setCreativeType] = useState<string>("subject_to");
  const [address, setAddress] = useState<ParsedAddress | null>(null);
  console.info("vurrent comps", address);

  const [addressError, setAddressError] = useState<string | null>(null);
  const addressInputRef = useRef<HTMLInputElement>(
    null as unknown as HTMLInputElement,
  );

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const mapsReady = useGoogleMaps(apiKey);

  usePlacesAutocomplete(addressInputRef, {
    country: "us",
    onAddress: (parsed) => {
      setAddress(parsed);
      setAddressError(null);
    },
    onInvalid: (msg) => {
      setAddress(null);
      setAddressError(msg);
    },
  });
  //navigate user using react router
  const navigate = useNavigate();

  const [createPropertyTrigger] = useCreatePropertyMutation();

  const [executeCreateProperty, { isLoading: isPropertyLoading }] =
    useApiMutation(createPropertyTrigger, {
      checkSuccess: (res: any) => {
        if (!res || typeof res !== "object") return false;
        if ("success" in res) return !!(res as any).success;
        return !!res.id || !!res.data?.id; // fallback
      },
      successMessage: "Property created",
      onSuccess: (res) => {
        const newId = res.data?.propertyID;
        if (newId) {
          navigate(`/properties/add/${newId}`);
        } else {
          setAddressError("Unexpected server response.");
        }
      },
      onBusinessError: (res: any) => {
        setAddressError(res?.message || "Unable to create property.");
      },
      onApiError: (res: any) => {
        setAddressError(res?.message || "Server error creating property.");
      },
      onGenericError: () => {
        setAddressError("Network error creating property.");
      },
    });
  const isValidAddress = !!address?.isValid;

  const handleCreate = useCallback(async () => {
    if (!isValidAddress || !address) {
      setAddressError("Select a complete US street address.");
      return;
    }
    const payload: any = {
      street: address.street,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      location: buildLocationString(address),
      dealType,
    };
    if (dealType === "creative") {
      payload.creativeStructure = creativeType;
    }
    await executeCreateProperty(payload);
  }, [address, isValidAddress, dealType, creativeType, executeCreateProperty]);

  return (
    <Card className="h-fit flex-1 p-6">
      {/* Top header row */}

      {/* Main grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left form area */}
        <div className="col-span-12 lg:col-span-7">
          <div className="mb-6 flex flex-col items-start justify-between gap-4 xl:flex-row">
            <div className="">
              <h1 className="text-2xl font-semibold tracking-tight">
                Add a Property
              </h1>
              <p className="text-muted-foreground mt-1 max-w-[520px] text-sm">
                Enter a Property Address to activate Home Dispo’s powerful
                tools: Collaborate with Partners, start Messages and Threads,
                List on the Marketplace, Connect with Buyers or Private Lenders.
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
            {/* Address search (Google Places) */}
            <div className="space-y-1">
              <div className="relative">
                <input
                  ref={addressInputRef}
                  type="text"
                  placeholder="Enter property address"
                  className="bg-muted/40 focus-visible:ring-primary h-12 w-full rounded-md border px-11 text-base outline-none focus-visible:ring-2"
                  disabled={!mapsReady}
                  aria-invalid={!!addressError}
                />
                <MapPin className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-red-500" />
                <Search className="text-muted-foreground absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2" />
              </div>
              {addressError && (
                <p className="text-xs text-red-500" role="alert">
                  {addressError}
                </p>
              )}
              {address && !addressError && (
                <p className="text-muted-foreground text-xs">
                  {buildLocationString(address)}
                </p>
              )}
            </div>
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
            <div className="aspect-[16/10] overflow-hidden rounded-lg lg:min-h-[500px] lg:w-full">
              {mapsReady ? (
                <PropertyMap lat={address?.latitude} lng={address?.longitude} />
              ) : (
                <div className="text-muted-foreground flex h-full w-full items-center justify-center text-sm">
                  Loading map...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Footer actions */}
      <div className="flex items-center justify-end gap-3">
        <LoadingButton
          onClick={handleCreate}
          isLoading={isPropertyLoading}
          disabled={!isValidAddress || isPropertyLoading}
          loadingText="Creating"
        >
          Continue
        </LoadingButton>
      </div>
    </Card>
  );
}
