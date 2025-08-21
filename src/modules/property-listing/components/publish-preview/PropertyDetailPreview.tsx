import React from "react";
import { PreviewSection } from "./PreviewSection";

export function PropertyDetailPreview() {
  return (
    <div className="rounded-lg">
      <div className="grid grid-cols-1 gap-x-4 gap-y-6 md:grid-cols-2 lg:grid-cols-4">
        <PreviewSection title="Property Type" value="Single Family" />
        <PreviewSection title="APN" value="R-9283-020-0081-3" />
        <PreviewSection title="Year Built" value="2004" />
        <PreviewSection title="HOA Dues" value="1.5" />
        <PreviewSection title="Bedrooms" value="4 Bed" />
        <PreviewSection title="Bathrooms" value="3 Bath" />
        <PreviewSection title="Property Size (Sqft)" value="1.5" />
        <PreviewSection title="Lot size (Sqft)" value="3,500 Sqft" />
        <PreviewSection title="Subdivision Name" value="Homestead North" />
        <div className="col-span-2">
          <PreviewSection
            title="Legal Description"
            value="LOT 057 PARCEL 22 AT HOMESTEAD NORTH CAB B - SLD 131 SEC 24 4S-3E"
          />
        </div>
      </div>
      <div className="my-4 border-t" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <PreviewSection title="Water Type" value="Municipal" />
        <PreviewSection title="Waste Type" value="Sewer" />
        <PreviewSection title="Electricity Supply" value="Yes" />
      </div>
    </div>
  );
}
