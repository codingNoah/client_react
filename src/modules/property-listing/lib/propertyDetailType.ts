import { z } from "zod";

/*
  NOTE: This schema has been restructured to more closely follow the shape of CorePropertyType
  while only including the fields the form currently cares about. This allows the form values
  to be sent directly (as a Partial<CorePropertyType>) without an extra mapping layer.

  Included top-level fields (subset of CorePropertyType):
    propertyType, yearBuilt, bedrooms, bathrooms, propertySize, lotSize

  Nested objects now mirror CorePropertyType:
    propertyDetails: { apn, hoaDues, hoaDuesFrequency, legalDescription, subdivisionName, waterType, wasteType, electricSupply }
    additionalInfo: {
      interior: { appliances, basement, flooring },
      utilityDetails: { cooling, heating, heatingFuel },
      others: { indoorFeatures, exteriorMaterial, roofAge, foundation }
    }
*/

const interiorSchema = z.object({
  appliances: z.array(z.string()).optional(),
  basement: z.string().optional(),
  flooring: z.array(z.string()).optional(),
});

const utilityDetailsSchema = z.object({
  cooling: z.array(z.string()).optional(),
  heating: z.array(z.string()).optional(),
  heatingFuel: z.array(z.string()).optional(),
});

const othersSchema = z.object({
  indoorFeatures: z.array(z.string()).optional(),
  exteriorMaterial: z.array(z.string()).optional(),
  roofAge: z.string().optional(),
  foundation: z.string().optional(),
});

const additionalInfoSchema = z.object({
  interior: interiorSchema.optional(),
  utilityDetails: utilityDetailsSchema.optional(),
  others: othersSchema.optional(),
});

const propertyDetailsSchema = z.object({
  apn: z
    .string({ required_error: "APN is required." })
    .min(1, "APN is required."),
  hoaDuesFrequency: z.string().optional(),
  hoaDues: z.number().optional(),
  legalDescription: z.string().optional(),
  subdivisionName: z.string().optional(),
  waterType: z.enum(["municipal", "well"]).optional(),
  wasteType: z.enum(["sewer", "septic"]).optional(),
  electricSupply: z.enum(["yes", "no"]).optional(),
});

export const propertyListingSchema = z.object({
  // Core / simple primitives the UI currently edits
  propertyType: z.string({ required_error: "Property type is required." }),
  yearBuilt: z.string({ required_error: "Year built is required." }),
  bedrooms: z.string({ required_error: "Number of bedrooms is required." }),
  bathrooms: z.string({ required_error: "Number of bathrooms is required." }),
  propertySize: z
    .number({ required_error: "Property size is required." })
    .positive("Size must be a positive number."),
  lotSize: z
    .number({ required_error: "Lot size is required." })
    .nonnegative("Lot size cannot be negative."),

  // Nested objects mirroring CorePropertyType
  propertyDetails: propertyDetailsSchema,
  additionalInfo: additionalInfoSchema,
});

/* =========================
   Types & Constants
========================= */
export type TabKey =
  | "SoldComps"
  | "ShortTermRental"
  | "LongTermRental"
  | "CoLiving"
  | "AffordableHousing";

export type Source =
  | "zillow"
  | "redfin"
  | "realtor"
  | "padsplit"
  | "affordable housing"
  | "airbnb"
  | "legacy";

export interface Comp {
  source: Source;
  price: string;
  score: number;
  address: string;
  beds: number;
  baths: number;
  sqft: number;
  lotSize: string;
  yearBuilt: number;
  carSpaces: number;
  status: "Active" | "Pending" | "Sold";
  averagePrice: {
    amount: string;
    percentage: number;
    trend: "up" | "down";
  };
  averageSqft: {
    amount: string;
    percentage: number;
    trend: "up" | "down";
  };
  averageAge: {
    amount: string;
    trend: "up" | "down";
  };
  distance: string;
  imageS3Key?: string;
  pinned: boolean;
  latitude?: number;
  longitude?: number;
  
  // Financial Information (Dollar Sign Tab)
  financialInfo?: {
    estimatedValue: string;
    lastSale: string;
    saleDate: string;
    pricePerSqft: string;
    estimatedRent: string;
  };
  
  // Owner Information (User Tab)
  ownerInfo?: {
    ownerName: string;
    mailingAddress: string;
    outOfState: boolean;
    absentee: boolean;
  };
  
  // Property Information (Info Tab)
  propertyInfo?: {
    landUse: string;
    agent: string;
  };
}

export interface ExtendedComp extends Comp {
  activeTab: TabKey;
}

export type SubjectPropertyBase = {
  id: string;
  address: string;
  // ...immutable/base subject details
};
export type SubjectTabData = {
  // tab-specific metrics/fields for subject property
  // e.g., capRate?: number; nightlyRate?: number; etc.
  [k: string]: string | number | null | undefined;
};

export type RefreshStatus = "idle" | "running" | "failed" | "completed";

export type Marker = { id: string; lat: number; lng: number; label?: string };

export type CompsResponse = {
  items: Comp[];
  total: number;
  // optionally: unpinnedCount?: number;
};

export type RefreshStatusResponse = {
  status: RefreshStatus;
  updatedAt?: string;
};
export type PropertyComparisonHeaderProps = {
  activeTab: TabKey;
  title?: string;
  showingText: string;
  onRefresh: () => void;
  refreshStatus?: RefreshStatus;
  onPrev: () => void;
  onNext: () => void;
  isFirstPage: boolean;
  isLastPage: boolean;
  itemsPerPage: number;
  loading: boolean;
  page: number;
  totalPages?: number;
  totalCount: number;
  subjectId: string;
};
// We can infer the TypeScript type directly from the schema
export type PropertyListingFormValues = z.infer<typeof propertyListingSchema>;
