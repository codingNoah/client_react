import { z } from "zod";

export const propertyListingSchema = z.object({
  // --- Property Details ---
  propertyType: z.string({ required_error: "Property type is required." }),
  yearBuilt: z.string({ required_error: "Year built is required." }),

  bedrooms: z.string({ required_error: "Number of bedrooms is required." }),
  bathrooms: z.string({ required_error: "Number of bathrooms is required." }),

  apn: z.string().min(1, "APN is required."),

  propertySize: z
    .number({ required_error: "Property size is required." })
    .positive("Size must be a positive number."),
  lotSize: z
    .number({ required_error: "Lot size is required." })
    .nonnegative("Lot size cannot be negative."),

  hoaDues: z.number().optional(), // The dollar amount
  hoaDuesFrequency: z.string().optional(), // e.g., Monthly, Annually

  legalDescription: z.string().optional(),
  subdivisionName: z.string().optional(),

  // --- Additional Informations ---

  // Interior
  appliances: z.array(z.string()).optional(),
  basement: z.string().optional(),
  flooring: z.array(z.string()).optional(),

  // Utility Details
  cooling: z.array(z.string()).optional(),
  heating: z.array(z.string()).optional(),
  heatingFuel: z.array(z.string()).optional(),

  // Others
  indoorFeatures: z.array(z.string()).optional(),
  exteriorMaterial: z.array(z.string()).optional(),

  wasteType: z.string().optional(),
  waterType: z.string().optional(),
  electricSupply: z.string().optional(),

  // Newly added fields to match UI
  roofAge: z.string().optional(),
  foundation: z.string().optional(),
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
  | "affordablehousing"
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
  imageUrl?: string;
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
