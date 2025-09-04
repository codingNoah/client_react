import { CalendarIcon, Info } from "lucide-react";
import { PreviewSection } from "./PreviewSection";
import TitlePreview from "./TitlePreview";
import type { CorePropertyType } from "@/redux/api/property/propertyTypes";
import {
  APPLIANCE_OPTIONS,
  BASEMENT_OPTIONS,
  FLOORING_OPTIONS,
  COOLING_OPTIONS,
  HEATING_OPTIONS,
  HEATING_FUEL_OPTIONS,
  INDOOR_FEATURES_OPTIONS,
  EXTERIOR_MATERIAL_OPTIONS,
  ROOF_AGE_OPTIONS,
  FOUNDATION_OPTIONS,
  type OptionType,
} from "@/modules/property-listing/lib/propertyDetailData";

function buildMap(options: OptionType[]) {
  return options.reduce<Record<string, string>>((acc, o) => {
    acc[o.value] = o.label;
    return acc;
  }, {});
}

const maps = {
  appliances: buildMap(APPLIANCE_OPTIONS),
  basement: buildMap(BASEMENT_OPTIONS),
  flooring: buildMap(FLOORING_OPTIONS),
  cooling: buildMap(COOLING_OPTIONS),
  heating: buildMap(HEATING_OPTIONS),
  heatingFuel: buildMap(HEATING_FUEL_OPTIONS),
  indoorFeatures: buildMap(INDOOR_FEATURES_OPTIONS),
  exteriorMaterial: buildMap(EXTERIOR_MATERIAL_OPTIONS),
  roofAge: buildMap(ROOF_AGE_OPTIONS),
  foundation: buildMap(FOUNDATION_OPTIONS),
};

function mapList(list?: string[], kind?: keyof typeof maps): string {
  if (!list || list.length === 0) return "N/A";
  const m = kind ? maps[kind] : undefined;
  return list
    .map((v) =>
      m && m[v]
        ? m[v]
        : v.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    )
    .join(", ");
}

function mapSingle(value?: string, kind?: keyof typeof maps): string {
  if (!value) return "N/A";
  const m = kind ? maps[kind] : undefined;
  return m && m[value]
    ? m[value]
    : value.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdditionalInfoPreview({
  propertyData,
}: {
  propertyData?: CorePropertyType;
}) {
  const interior = propertyData?.additionalInfo?.interior;
  const util = propertyData?.additionalInfo?.utilityDetails;
  const others = propertyData?.additionalInfo?.others;

  return (
    <div className="space-y-8">
      {/* Interior Section */}
      <div>
        <TitlePreview title="Interior" />
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 pt-4 md:grid-cols-2 lg:grid-cols-4">
          <PreviewSection
            title="Appliances"
            value={mapList(interior?.appliances, "appliances")}
          />
          <PreviewSection
            title="Basement"
            value={mapSingle(interior?.basement, "basement")}
          />
          <PreviewSection
            title="Flooring"
            value={mapList(interior?.flooring, "flooring")}
          />
        </div>
      </div>

      {/* Utility Details Section */}
      <div>
        <TitlePreview title="Utility Details" />
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 pt-4 md:grid-cols-2 lg:grid-cols-4">
          <PreviewSection
            title="Cooling"
            value={mapList(util?.cooling, "cooling")}
          />
          <PreviewSection
            title="Heating"
            value={mapList(util?.heating, "heating")}
          />
          <PreviewSection
            title="Heating Fuel"
            value={mapList(util?.heatingFuel, "heatingFuel")}
          />
        </div>
      </div>

      {/* Others Section */}
      <div>
        <TitlePreview title="Others" />
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 pt-4 md:grid-cols-2 lg:grid-cols-4">
          <PreviewSection
            title="Indoor Features"
            value={mapList(others?.indoorFeatures, "indoorFeatures")}
          />
          <PreviewSection
            title="Exterior Material"
            value={mapList(others?.exteriorMaterial, "exteriorMaterial")}
          />
          <PreviewSection
            title="Roof Age"
            value={mapSingle(others?.roofAge, "roofAge")}
          />
          <PreviewSection
            title="Foundation"
            value={mapSingle(others?.foundation, "foundation")}
          />
        </div>
      </div>

      {/* The following sections currently have no backing data in CorePropertyType. Keeping placeholders or could be removed later. */}

      <div className="space-y-3">
        <div className="bg-muted/40 text-muted-foreground rounded-lg border p-4 text-sm">
          <span>
            <strong>Property Description </strong>
          </span>
          <p>
            Beautifully maintained 3-bedroom, 2-bath single-family home offering
            1,850 sq. ft. of comfortable living space. Features include an
            open-concept floor plan with a bright living room, modern kitchen
            with quartz countertops, stainless steel appliances, and a large
            center island perfect for entertaining. The master suite boasts a
            walk-in closet and a private bath with a soaking tub and separate
            shower. Enjoy the spacious fenced backyard with a covered patio,
            ideal for gatherings or relaxing evenings. Located in a
            family-friendly neighborhood, just minutes from top-rated schools,
            parks, shopping centers, and public transportation. Perfect for
            first-time buyers or investors seeking a turnkey property.
          </p>
        </div>
      </div>

      <div>
        <TitlePreview title="Title Company / Attorney" />
        <div className="flex flex-wrap justify-between gap-2">
          <PreviewSection
            title="Company Name"
            value="Horizon Title & Escrow Services"
          />
          <PreviewSection title="Escrow Officer" value="Melissa Carter" />
          <PreviewSection title="Close of Escrow" value="12/12/2025" />
          <PreviewSection
            title="Earnest Money Deposit"
            value={
              <div className="flex flex-col">
                <span>A to B: $500</span>
                <span>B to C: $5,000</span>
              </div>
            }
          />
        </div>
      </div>

      <div className="space-y-3">
        <TitlePreview title="Offers Deadline" />
        <div className="bg-muted/40 flex items-center gap-4 rounded-lg border p-3.5">
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <span>mm/dd/yyyy</span>
            <span>00:00 AM</span>
          </div>
          <CalendarIcon className="text-muted-foreground h-5 w-5" />
        </div>
      </div>

      <div className="space-y-3">
        <div className="bg-muted/40 text-muted-foreground rounded-lg border p-4 text-sm">
          <span>
            <strong>Property Access Information </strong>
          </span>
          <p>
            Property is vacant and available for viewing between 9:00 AM and
            6:00 PM daily. The lockbox is securely attached to the front porch
            railing on the left side of the entrance. Use the code provided to
            retrieve the key, and please ensure the lockbox is properly closed
            after use. All interior doors should be left as found, and lights
            turned off after the showing. Parking is available on the driveway
            and along the curb in front of the house. For any issues accessing
            the property, please contact the listing agent directly.
          </p>
        </div>
      </div>

      {/* Lock Box Code Section */}
      <div className="flex items-center justify-end gap-2 text-sm">
        <span className="text-muted-foreground">Lock Box Code:</span>
        <span className="font-semibold">894651</span>
        <Info className="text-muted-foreground h-4 w-4" />
      </div>
    </div>
  );
}
