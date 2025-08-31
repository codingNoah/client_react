import { z } from "zod";
import {
  dealTypeValues,
  hoaValues,
  occupancyValues,
} from "../lib/buyboxSchema";
import type { BuyboxMode } from "./types";

// Recreate percent helper consistent with original schema
const percentNumber = z
  .number({ invalid_type_error: "Must be a number" })
  .min(0, "Must be >= 0")
  .max(100, "Must be <= 100")
  .optional();

// buybox section (excluding locations)
export const buyboxSectionSchema = z
  .object({
    dealType: z.enum(dealTypeValues),
    propertyType: z.string().min(1, "Required"),
    priceMin: z.number().min(0).optional(),
    priceMax: z.number().min(0).optional(),
    entryFeeMin: z.number().min(0).optional(),
    entryFeeMax: z.number().min(0).optional(),
    maxEntryFeePercent: percentNumber,
    cashOnCashPercent: percentNumber,
    yearBuiltMin: z.string().optional(),
    yearBuiltMax: z.string().optional(),
    bedsMin: z.string().optional(),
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

export const contactSectionSchema = z.object({
  firstName: z.string().min(1, "Required"),
  lastName: z.string().min(1, "Required"),
  email: z.string().email("Invalid email"),
  phoneNo: z.string().min(7, "Invalid phone").optional(),
});

export const locationSectionSchema = z.object({
  locations: z.array(z.string().min(2)).min(1, "Add at least one location"),
});

export function buildMergedSchema(mode: BuyboxMode) {
  if (mode === "NEW_BUYER") {
    return z.object({
      contactSection: contactSectionSchema,
      locationSection: locationSectionSchema,
      buyboxSection: buyboxSectionSchema,
    });
  }
  return z.object({
    locationSection: locationSectionSchema,
    buyboxSection: buyboxSectionSchema,
  });
}

export type ContactSectionValues = z.infer<typeof contactSectionSchema>;
export type LocationSectionValues = z.infer<typeof locationSectionSchema>;
export type BuyboxSectionValues = z.infer<typeof buyboxSectionSchema>;

export type MergedFormData =
  | {
      contactSection: ContactSectionValues;
      locationSection: LocationSectionValues;
      buyboxSection: BuyboxSectionValues;
    }
  | {
      locationSection: LocationSectionValues;
      buyboxSection: BuyboxSectionValues;
    };
