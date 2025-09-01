import { z } from "zod";

// Reusable helpers
const percentNumber = z
  .number({ invalid_type_error: "Must be a number" })
  .min(0, "Must be >= 0")
  .max(100, "Must be <= 100")
  .optional();

export const dealTypeValues = ["cash", "creative"] as const;
export const hoaValues = ["yes", "no", "any"] as const;
export const occupancyValues = ["vacant", "occupied", "any"] as const;

// Year options etc could be sourced centrally; kept inline or injected.
export const buyboxSchema = z
  .object({
    dealType: z.enum(dealTypeValues),
    locations: z.array(z.string().min(1)).max(100).default([]),
    propertyType: z.string().min(1, "Required"),
    priceMin: z.number().min(0).optional(),
    priceMax: z.number().min(0).optional(),
    entryFeeMin: z.number().min(0).optional(),
    entryFeeMax: z.number().min(0).optional(),
    maxEntryFeePercent: percentNumber,
    cashOnCashPercent: percentNumber,
    yearBuiltMin: z.string().optional(),
    yearBuiltMax: z.string().optional(),
    bedsMin: z.string().optional(), // using string to allow values like "6+"
    bedsMax: z.string().optional(),
    bathsMin: z.string().optional(),
    bathsMax: z.string().optional(),
    propertySqftMin: z.number().min(0).optional(),
    propertySqftMax: z.number().min(0).optional(),
    lotSizeSqftMin: z.number().min(0).optional(),
    lotSizeSqftMax: z.number().min(0).optional(),
    rehabLevels: z.array(z.string()).default([]),
    exitStrategies: z.array(z.string()).default([]),
    hoa: z.enum(hoaValues),
    occupancy: z.enum(occupancyValues),
    conditions: z.object({
      fireDamaged: z.boolean().default(false),
      floodDamaged: z.boolean().default(false),
      solarPanels: z.boolean().default(false),
      swimmingPool: z.boolean().default(false),
      floodZone: z.boolean().default(false),
      foundationIssues: z.boolean().default(false),
    }),
  })
  .refine(
    (d) => {
      if (d.priceMin != null && d.priceMax != null)
        return d.priceMax >= d.priceMin;
      return true;
    },
    { message: "Max price must be greater than min price", path: ["priceMax"] },
  )
  .refine(
    (d) => {
      if (d.dealType === "creative") {
        if (d.entryFeeMin != null && d.entryFeeMax != null)
          return d.entryFeeMax >= d.entryFeeMin;
      }
      return true;
    },
    { message: "Entry fee max must be >= min", path: ["entryFeeMax"] },
  );

export type BuyboxFormValues = z.infer<typeof buyboxSchema>;

export const YEAR_OPTIONS = Array.from(
  { length: 2026 - 1950 },
  (_, i) => 1950 + i,
)
  .reverse()
  .map((y) => ({ value: String(y), label: String(y) }));

export const BED_OPTIONS = [1, 2, 3, 4, 5, 6]
  .map((n) => ({ value: String(n), label: String(n) }))
  .concat([{ value: "6+", label: "6+" }]);

export const BATH_OPTIONS = BED_OPTIONS; // reuse

export const PROPERTY_TYPE_OPTIONS_LOCAL = [
  { value: "single-family", label: "Single Family" },
  { value: "multi-family", label: "Multi Family" },
];

export const REHAB_LEVEL_OPTIONS = [
  { value: "turnkey", label: "Turnkey" },
  { value: "light", label: "Light" },
  { value: "medium", label: "Medium" },
  { value: "heavy", label: "Heavy" },
  { value: "gut", label: "Gut" },
  { value: "tear-down", label: "Tear Down" },
];

export const EXIT_STRATEGY_OPTIONS = [
  { value: "fix-flip", label: "Fix & Flip" },
  { value: "short-term", label: "Short Term Rental" },
  { value: "mid-term", label: "Mid Term Rental" },
  { value: "long-term", label: "Long Term Rental" },
  { value: "co-living", label: "Co-living" },
  { value: "wrap", label: "Wrap" },
  { value: "section-8", label: "Section 8" },
  { value: "novation", label: "Novation" },
  { value: "sober-living", label: "Sober Living" },
  { value: "group-home", label: "Group Home" },
];

export const HOA_OPTIONS = hoaValues.map((v) => ({
  value: v,
  label: v.charAt(0).toUpperCase() + v.slice(1),
}));
export const OCCUPANCY_OPTIONS = occupancyValues.map((v) => ({
  value: v,
  label: v.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
}));
