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

// We can infer the TypeScript type directly from the schema
export type PropertyListingFormValues = z.infer<typeof propertyListingSchema>;
