import type { ExtendedComp, TabKey } from "./type";

// Define a reusable type for our dropdown options
export type OptionType = {
  label: string;
  value: string;
};

// --- Data for Property Details ---

export const PROPERTY_TYPE_OPTIONS: OptionType[] = [
  { value: "single_family", label: "Single Family" },
  { value: "condo", label: "Condo" },
  { value: "townhouse", label: "Townhouse" },
  { value: "multi_family", label: "Multi-Family" },
  { value: "lot", label: "Lot / Land" },
];

// Helper to generate a list of years
const currentYear = new Date().getFullYear();
export const YEAR_BUILT_OPTIONS: OptionType[] = Array.from(
  { length: currentYear - 1899 },
  (_, i) => {
    const year = currentYear - i;
    return { value: year.toString(), label: year.toString() };
  },
);

export const BED_BATH_OPTIONS: OptionType[] = [
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
  { value: "5", label: "5+" },
];

export const HOA_FREQUENCY_OPTIONS: OptionType[] = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "annually", label: "Annually" },
];

// --- Data for Additional Informations ---

export const APPLIANCE_OPTIONS: OptionType[] = [
  { value: "dishwasher", label: "Dishwasher" },
  { value: "dryer", label: "Dryer" },
  { value: "microwave", label: "Microwave" },
  { value: "oven", label: "Oven" },
  { value: "refrigerator", label: "Refrigerator" },
  { value: "washer", label: "Washer" },
];

export const BASEMENT_OPTIONS: OptionType[] = [
  { value: "finished", label: "Finished" },
  { value: "unfinished", label: "Unfinished" },
  { value: "partially_finished", label: "Partially Finished" },
  { value: "none", label: "None" },
];

export const FLOORING_OPTIONS: OptionType[] = [
  { value: "carpet", label: "Carpet" },
  { value: "hardwood", label: "Hardwood" },
  { value: "laminate", label: "Laminate" },
  { value: "tile", label: "Tile" },
  { value: "vinyl", label: "Vinyl" },
];

export const COOLING_OPTIONS: OptionType[] = [
  { value: "central_air", label: "Central Air" },
  { value: "evaporative_cooler", label: "Evaporative Cooler" },
  { value: "geothermal", label: "Geothermal" },
  { value: "wall_unit", label: "Wall Unit" },
  { value: "none", label: "None" },
];

export const HEATING_OPTIONS: OptionType[] = [
  { value: "forced_air", label: "Forced Air" },
  { value: "heat_pump", label: "Heat Pump" },
  { value: "radiant", label: "Radiant" },
  { value: "furnace", label: "Furnace" },
];

export const HEATING_FUEL_OPTIONS: OptionType[] = [
  { value: "electric", label: "Electric" },
  { value: "natural_gas", label: "Natural Gas" },
  { value: "propane", label: "Propane" },
  { value: "oil", label: "Oil" },
];

export const INDOOR_FEATURES_OPTIONS: OptionType[] = [
  { value: "fireplace", label: "Fireplace" },
  { value: "vaulted_ceiling", label: "Vaulted Ceiling" },
  { value: "walk_in_closet", label: "Walk-In Closet" },
  { value: "skylights", label: "Skylights" },
];

export const EXTERIOR_MATERIAL_OPTIONS: OptionType[] = [
  { value: "brick", label: "Brick" },
  { value: "siding", label: "Siding" },
  { value: "stucco", label: "Stucco" },
  { value: "stone", label: "Stone" },
  { value: "wood", label: "Wood" },
];

// Additional: Roof age and foundation
export const ROOF_AGE_OPTIONS: OptionType[] = [
  { value: "0_5", label: "0-5 years" },
  { value: "6_10", label: "6-10 years" },
  { value: "11_20", label: "11-20 years" },
  { value: "20_plus", label: "20+ years" },
  { value: "unknown", label: "Unknown" },
];

export const FOUNDATION_OPTIONS: OptionType[] = [
  { value: "slab", label: "Slab" },
  { value: "basement", label: "Basement" },
  { value: "crawl_space", label: "Crawl Space" },
  { value: "pier_and_beam", label: "Pier & Beam" },
];

export const dealTypeOptions = [
  { value: "cash", label: "Cash" },
  { value: "creative", label: "Creative" },
];

//wasteType

export const WASTE_TYPE_OPTIONS: OptionType[] = [
  { value: "septic", label: "Septic" },
  { value: "public", label: "Public" },
];

//   waterType: z.string().optional(),
//   electricSupply: z.string().optional(),

export const WATER_TYPE_OPTIONS: OptionType[] = [
  { value: "well", label: "Well" },
  { value: "public", label: "Public" },
];
export const ELECTRIC_SUPPLY_OPTIONS: OptionType[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

export const TABS: { key: TabKey; label: string }[] = [
  { key: "SoldComps", label: "Sold Comps" },
  { key: "ShortTermRental", label: "Short Term Rental" },
  { key: "CoLiving", label: "Co-Living" },  
  { key: "LongTermRental", label: "Long Term Rental" },  
  { key: "AffordableHousing", label: "Affordable Housing" },
];

export const MOCK_COMPS: ExtendedComp[] = [
  {
    price: "$450,000",
    score: 85,
    address: "123 Main St, Springfield",
    beds: 3,
    baths: 2,
    sqft: 1800,
    lotSize: "0.25 acres",
    yearBuilt: 1995,
    carSpaces: 2,
    status: "Sold",
    averagePrice: {
      amount: "$440,000",
      percentage: 2.3,
      trend: "up",
    },
    averageSqft: {
      amount: "1750 sqft",
      percentage: 2.9,
      trend: "up",
    },
    averageAge: {
      amount: "28 years",
      trend: "down",
    },
    distance: "0.5 miles",
    imageUrl: "https://via.placeholder.com/150",
    activeTab: "SoldComps",
    source: "zillow"
  },
  {
    price: "$375,000",
    score: 78,
    address: "456 Elm St, Springfield",
    beds: 4,
    baths: 3,
    sqft: 2200,
    lotSize: "0.35 acres",
    yearBuilt: 1980,
    carSpaces: 1,
    status: "Pending",
    averagePrice: {
      amount: "$380,000",
      percentage: -1.3,
      trend: "down",
    },
    averageSqft: {
      amount: "2100 sqft",
      percentage: 4.8,
      trend: "up",
    },
    averageAge: {
      amount: "43 years",
      trend: "up",
    },
    distance: "1.2 miles",
    imageUrl: "https://via.placeholder.com/150",
    activeTab: "SoldComps",
    source: "zillow"
  },
  {
    price: "$500,000",
    score: 92,
    address: "789 Oak St, Springfield",
    beds: 5,
    baths: 4,
    sqft: 3000,
    lotSize: "0.5 acres",
    yearBuilt: 2010,
    carSpaces: 3,
    status: "Active",
    averagePrice: {
      amount: "$490,000",
      percentage: 2.0,
      trend: "up",
    },
    averageSqft: {
      amount: "2900 sqft",
      percentage: 3.4,
      trend: "up",
    },
    averageAge: {
      amount: "13 years",
      trend: "down",
    },
    distance: "2.0 miles",
    imageUrl: "https://via.placeholder.com/150",
    activeTab: "SoldComps",
    source: "zillow"
  },
  {
    price: "$500,000",
    score: 92,
    address: "789 Oak St, Springfield",
    beds: 5,
    baths: 4,
    sqft: 3000,
    lotSize: "0.5 acres",
    yearBuilt: 2010,
    carSpaces: 3,
    status: "Active",
    averagePrice: {
      amount: "$490,000",
      percentage: 2.0,
      trend: "up",
    },
    averageSqft: {
      amount: "2900 sqft",
      percentage: 3.4,
      trend: "up",
    },
    averageAge: {
      amount: "13 years",
      trend: "down",
    },
    distance: "2.0 miles",
    imageUrl: "https://via.placeholder.com/150",
    activeTab: "SoldComps",
    source: "zillow"
  },
    {
      price: "$500,000",
      score: 92,
      address: "789 Oak St, Springfield",
      beds: 5,
      baths: 4,
      sqft: 3000,
      lotSize: "0.5 acres",
      yearBuilt: 2010,
      carSpaces: 3,
      status: "Active",
      averagePrice: {
        amount: "$490,000",
        percentage: 2.0,
        trend: "up",
      },
      averageSqft: {
        amount: "2900 sqft",
        percentage: 3.4,
        trend: "up",
      },
      averageAge: {
        amount: "13 years",
        trend: "down",
      },
      distance: "2.0 miles",
      imageUrl: "https://via.placeholder.com/150",
      activeTab: "SoldComps",
      source: "zillow"
    },
    {
      price: "$500,000",
      score: 92,
      address: "789 Oak St, Springfield",
      beds: 5,
      baths: 4,
      sqft: 3000,
      lotSize: "0.5 acres",
      yearBuilt: 2010,
      carSpaces: 3,
      status: "Active",
      averagePrice: {
        amount: "$490,000",
        percentage: 2.0,
        trend: "up",
      },
      averageSqft: {
        amount: "2900 sqft",
        percentage: 3.4,
        trend: "up",
      },
      averageAge: {
        amount: "13 years",
        trend: "down",
      },
      distance: "2.0 miles",
      imageUrl: "https://via.placeholder.com/150",
      activeTab: "SoldComps",
      source: "zillow"
    },
];