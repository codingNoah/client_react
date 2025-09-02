import React from "react";
import { PreviewSection } from "./PreviewSection";
import type { CorePropertyType } from "@/redux/api/property/propertyTypes";

// Helper to normalize display values and apply N/A for empty-ish input
function displayValue(value: unknown): string {
  if (value === null || value === undefined) return "N/A";
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? "N/A" : trimmed;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value.toLocaleString() : "N/A";
  }
  return String(value);
}

function capitalizeWords(str: string | undefined): string {
  if (!str) return "N/A";
  return (
    str
      .replace(/_/g, " ")
      .split(" ")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ") || "N/A"
  );
}

function formatCount(value: unknown, singular: string, plural: string): string {
  if (value === null || value === undefined || value === "") return "N/A";
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "N/A";
  const label = num === 1 ? singular : plural;
  return `${num} ${label}`;
}

function formatSqft(value: unknown): string {
  if (value === null || value === undefined || value === "") return "N/A";
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return "N/A";
  return `${num.toLocaleString()} Sqft`;
}

export function PropertyDetailPreview({
  propertyData,
}: {
  propertyData?: CorePropertyType;
}) {
  const propertyDetails =
    propertyData?.propertyDetails ??
    ({} as CorePropertyType["propertyDetails"]);

  return (
    <div className="rounded-lg">
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2 lg:grid-cols-4">
        <PreviewSection
          title="Property Type"
          value={displayValue(propertyData?.propertyType)}
        />
        <PreviewSection title="APN" value={displayValue(propertyDetails.apn)} />
        <PreviewSection
          title="Year Built"
          value={displayValue(propertyData?.yearBuilt)}
        />
        <PreviewSection
          title="HOA Dues"
          value={displayValue(propertyDetails.hoaDues)}
        />
        <PreviewSection
          title="Bedrooms"
          value={formatCount(propertyData?.bedrooms, "Bed", "Beds")}
        />
        <PreviewSection
          title="Bathrooms"
          value={formatCount(propertyData?.bathrooms, "Bath", "Baths")}
        />
        <PreviewSection
          title="Property Size (Sqft)"
          value={formatSqft(propertyData?.propertySize)}
        />
        <PreviewSection
          title="Lot size (Sqft)"
          value={formatSqft(propertyData?.lotSize)}
        />
        <PreviewSection
          title="Subdivision Name"
          value={displayValue(propertyDetails.subdivisionName)}
        />
        <div className="col-span-2">
          <PreviewSection
            title="Legal Description"
            value={displayValue(propertyDetails.legalDescription)}
          />
        </div>
      </div>
      <div className="my-4 border-t" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <PreviewSection
          title="Water Type"
          value={capitalizeWords(propertyDetails.waterType)}
        />
        <PreviewSection
          title="Waste Type"
          value={capitalizeWords(propertyDetails.wasteType)}
        />
        <PreviewSection
          title="Electricity Supply"
          value={capitalizeWords(propertyDetails.electricSupply)}
        />
      </div>
    </div>
  );
}
