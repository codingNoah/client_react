import { Value } from "@radix-ui/react-select";
import type { ExtendedComp, TabKey } from "./propertyDetailType";

// Define a reusable type for our dropdown options
export type OptionType = {
  label: string;
  value: string;
};

// --- Data for Property Details ---

// From HTML form (kept order & labels), values normalized to snake_case
export const PROPERTY_TYPE_OPTIONS: OptionType[] = [
  { value: "single_family", label: "Single Family" },
  { value: "condo_townhouse", label: "Condo/Townhouse" },
  { value: "mobile_home", label: "Mobile Home" },
  { value: "land", label: "Land" },
  { value: "multi_family_2_4", label: "Multi-Family 2-4" },
  { value: "multi_family_5_plus", label: "Multi-Family 5+" },
  { value: "mobile_home_park", label: "Mobile Home Park" },
  { value: "rv_park", label: "RV Park" },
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
  { value: "5", label: "5" },
  { value: "6", label: "6" },
];

export const BATHS_OPTIONS: OptionType[] = [
  {
    value: "1",
    label: "1",
  },
  {
    value: "1.25",
    label: "1.25",
  },
  {
    value: "1.5",
    label: "1.5",
  },
  {
    value: "1.75",
    label: "1.75",
  },
  {
    value: "2",
    label: "2",
  },
  {
    value: "2.25",
    label: "2.25",
  },
  {
    value: "2.5",
    label: "2.5",
  },
  {
    value: "2.75",
    label: "2.75",
  },
  {
    value: "3",
    label: "3",
  },
];

export const HOA_FREQUENCY_OPTIONS: OptionType[] = [
  { value: "no_hoa", label: "No H.O.A." },
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "semi_annually", label: "Semi-Annually" },
  { value: "annually", label: "Annually" },
];

// --- Data for Additional Informations ---

export const APPLIANCE_OPTIONS: OptionType[] = [
  { value: "dishwasher", label: "Dishwasher" },
  { value: "dryer", label: "Dryer" },
  { value: "freezer", label: "Freezer" },
  { value: "garbage_disposal", label: "Garbage Disposal" },
  { value: "microwave", label: "Microwave" },
  { value: "range_oven", label: "Range / Oven" },
  { value: "refrigerator", label: "Refrigerator" }, // typo fixed
  { value: "trash_compactor", label: "Trash Compactor" },
  { value: "washer", label: "Washer" },
];

export const BASEMENT_OPTIONS: OptionType[] = [
  { value: "no_basement", label: "No Basement" },
  { value: "finished", label: "Finished" },
  { value: "partially_finished", label: "Partially Finished" },
  { value: "unfinished", label: "Unfinished" },
];

export const FLOORING_OPTIONS: OptionType[] = [
  { value: "carpet", label: "Carpet" },
  { value: "concrete", label: "Concrete" },
  { value: "hardwood", label: "Hardwood" },
  { value: "laminate", label: "Laminate" },
  { value: "linoleum_vinyl", label: "Linoleum / Vinyl" },
  { value: "slate", label: "Slate" },
  { value: "softwood", label: "Softwood" },
  { value: "tile", label: "Tile" },
  { value: "other", label: "Others" },
];

export const COOLING_OPTIONS: OptionType[] = [
  { value: "central", label: "Central" },
  { value: "evaporative", label: "Evaporative" },
  { value: "geothermal", label: "Geothermal" },
  { value: "refrigeration", label: "Refrigeration" },
  { value: "solar", label: "Solar" },
  { value: "wall", label: "Wall" },
  { value: "other", label: "Other" },
  { value: "none", label: "None" },
];

export const HEATING_OPTIONS: OptionType[] = [
  { value: "baseboard", label: "Baseboard" },
  { value: "forced_air", label: "Forced Air" },
  { value: "geothermal", label: "Geothermal" },
  { value: "radiant", label: "Radiant" },
  { value: "stove", label: "Stove" },
  { value: "wall", label: "Wall" },
  { value: "central", label: "Central" },
  { value: "other", label: "Other" },
];

export const HEATING_FUEL_OPTIONS: OptionType[] = [
  { value: "coal", label: "Coal" },
  { value: "electric", label: "Electric" },
  { value: "gas", label: "Gas" },
  { value: "oil", label: "Oil" },
  { value: "propane_butane", label: "Propane / Butane" },
  { value: "solar", label: "Solar" },
  { value: "wood_pellet", label: "Wood / Pellet" },
  { value: "other", label: "Other" },
  { value: "none", label: "None" },
];

export const INDOOR_FEATURES_OPTIONS: OptionType[] = [
  { value: "attic", label: "Attic" },
  { value: "cable_ready", label: "Cable Ready" },
  { value: "ceiling_fan", label: "Ceiling Fan" },
  { value: "double_pane", label: "Double Pane" },
  { value: "fireplace", label: "Fireplace" },
  { value: "intercom_system", label: "Intercom System" },
  { value: "jetted_tub", label: "Jetted Tub" },
  { value: "mother_in_law_apartment", label: "Mother-in-law Apartment" },
  { value: "security_system", label: "Security System" },
  { value: "vaulted_ceiling", label: "Vaulted Ceiling" },
  { value: "central", label: "Central" },
  { value: "wet_bar", label: "Wet Bar" },
  { value: "wired", label: "Wired" },
];

export const EXTERIOR_MATERIAL_OPTIONS: OptionType[] = [
  { value: "brick", label: "Brick" },
  { value: "cement_concrete", label: "Cement / Concrete" },
  { value: "composition", label: "Composition" },
  { value: "metal", label: "Metal" },
  { value: "shingle", label: "Shingle" },
  { value: "stucco", label: "Stucco" },
  { value: "vinyl", label: "Vinyl" },
  { value: "wood", label: "Wood" },
  { value: "wood_products", label: "Wood Products" },
  { value: "other", label: "Other" },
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
  { value: "stone", label: "Stone" },
  { value: "concrete_perimeter", label: "Concrete Perimeter" },
  { value: "slab", label: "Slab" },
  { value: "block", label: "Block" },
  { value: "brick_mortar", label: "Brick/Mortar" },
];

export const dealTypeOptions = [
  { value: "cash", label: "Cash" },
  { value: "creative", label: "Creative" },
];

//wasteType

export const WASTE_TYPE_OPTIONS: OptionType[] = [
  { value: "sewer", label: "Sewer" },
  { value: "septic", label: "Septic" },
];

//   waterType: z.string().optional(),
//   electricSupply: z.string().optional(),

export const WATER_TYPE_OPTIONS: OptionType[] = [
  { value: "municipal", label: "Municipal" },
  { value: "well", label: "Well" },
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
    lotSize: "0.25 ",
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
    source: "zillow",
  },
  {
    price: "$450,000",
    score: 85,
    address: "123 Main St, Springfield",
    beds: 3,
    baths: 2,
    sqft: 1800,
    lotSize: "0.25 ",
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
    source: "zillow",
  },
  {
    price: "$450,000",
    score: 85,
    address: "123 Main St, Springfield",
    beds: 3,
    baths: 2,
    sqft: 1800,
    lotSize: "0.25 ",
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
    source: "zillow",
  },
  {
    price: "$450,000",
    score: 85,
    address: "123 Main St, Springfield",
    beds: 3,
    baths: 2,
    sqft: 1800,
    lotSize: "0.25 ",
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
    source: "zillow",
  },
  {
    price: "$450,000",
    score: 85,
    address: "123 Main St, Springfield",
    beds: 3,
    baths: 2,
    sqft: 1800,
    lotSize: "0.25 ",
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
    source: "zillow",
  },
  {
    price: "$450,000",
    score: 85,
    address: "123 Main St, Springfield",
    beds: 3,
    baths: 2,
    sqft: 1800,
    lotSize: "0.25 ",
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
    source: "zillow",
  },
  {
    price: "$450,000",
    score: 85,
    address: "123 Main St, Springfield",
    beds: 3,
    baths: 2,
    sqft: 1800,
    lotSize: "0.25 ",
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
    source: "zillow",
  },
  {
    price: "$450,000",
    score: 85,
    address: "123 Main St, Springfield",
    beds: 3,
    baths: 2,
    sqft: 1800,
    lotSize: "0.25 ",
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
    source: "zillow",
  },
  {
    price: "$375,000",
    score: 78,
    address: "456 Elm St, Springfield",
    beds: 4,
    baths: 3,
    sqft: 2200,
    lotSize: "0.35 ",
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
    source: "zillow",
  },
  {
    price: "$500,000",
    score: 92,
    address: "789 Oak St, Springfield",
    beds: 5,
    baths: 4,
    sqft: 3000,
    lotSize: "0.5 ",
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
    source: "zillow",
  },
  {
    price: "$500,000",
    score: 92,
    address: "789 Oak St, Springfield",
    beds: 5,
    baths: 4,
    sqft: 3000,
    lotSize: "0.5 ",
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
    source: "zillow",
  },
  {
    price: "$500,000",
    score: 92,
    address: "789 Oak St, Springfield",
    beds: 5,
    baths: 4,
    sqft: 3000,
    lotSize: "0.5 ",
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
    source: "zillow",
  },
  {
    price: "$500,000",
    score: 92,
    address: "789 Oak St, Springfield",
    beds: 5,
    baths: 4,
    sqft: 3000,
    lotSize: "0.5 ",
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
    source: "zillow",
  },
];

export const demographicMockData = {
  age_data: [
    {
      age: "0-4",
      female: 413,
      male: 285,
    },
    {
      age: "5-9",
      female: 695,
      male: 337,
    },
    {
      age: "10-14",
      female: 433,
      male: 517,
    },
    {
      age: "15-19",
      female: 739,
      male: 689,
    },
    {
      age: "20-24",
      female: 1209,
      male: 1164,
    },
    {
      age: "25-29",
      female: 841,
      male: 899,
    },
    {
      age: "30-34",
      female: 919,
      male: 868,
    },
    {
      age: "35-39",
      female: 684,
      male: 695,
    },
    {
      age: "40-44",
      female: 440,
      male: 534,
    },
    {
      age: "45-49",
      female: 286,
      male: 308,
    },
    {
      age: "50-54",
      female: 413,
      male: 266,
    },
    {
      age: "55-59",
      female: 392,
      male: 401,
    },
    {
      age: "60-64",
      female: 368,
      male: 422,
    },
    {
      age: "65-69",
      female: 449,
      male: 315,
    },
    {
      age: "70-74",
      female: 318,
      male: 200,
    },
    {
      age: "75-79",
      female: 177,
      male: 45,
    },
  ],
  economic_data: {
    income: {
      distribution: {
        "25-50k": 25.9,
        "50-100k": 30.2,
        "<25k": 24.4,
        ">100k": 19.5,
      },
      median_household: 59710,
      per_capita: 37968,
    },
    unemployment: {
      labor_force: 9818,
      rate: 4.87,
      unemployed: 478,
    },
  },
  education_data: {
    bachelors_plus: null,
    high_school_plus: null,
  },
  female_population: 8964,
  gender_data: {
    female: 52.7,
    male: 47.3,
  },
  housing_data: {
    costs: {
      median_home_percentage_increase: 5.212014134275619,
      median_home_value: 238200,
      median_rent: 1155,
      median_rent_percentage_increase: 3.494623655913978,
      owner_cost_burden: 20.4,
      renter_cost_burden: 50.5,
    },
    stock: {
      median_year_built: 1938,
      owner_occupied: 49.6,
      renter_occupied: 50.4,
      total_units: 8655,
      vacancy_rate: 12.6,
    },
  },
  male_population: 8055,
  mobility_data: {
    commute: {
      average_minutes: 134945,
      mode_share: {
        bicycle: 0.3,
        carpool: 4.2,
        drive_alone: 71.3,
        public_transit: 3.1,
        walk: 3.7,
        wfh: 16.7,
      },
    },
    migration: {
      annual_churn_rate: 24.4,
      in_migration: {
        abroad: 1.1,
        other_county: 14.8,
        other_state: 30.6,
        same_county: 53.5,
      },
    },
  },
  population_trends: {
    acceleration: [
      null,
      null,
      4.54,
      2.69,
      -3.17,
      2.17,
      0.69,
      -0.93,
      -5.81,
      8.64,
      -6.07,
      1.88,
      -4.57,
    ],
    growth_rate: [
      null,
      -3.42,
      1.12,
      3.81,
      0.64,
      2.81,
      3.5,
      2.57,
      -3.24,
      5.4,
      -0.67,
      1.21,
      -3.36,
    ],
    population: [
      15423, 14896, 15063, 15637, 15737, 16179, 16745, 17176, 16619, 17517,
      17400, 17610, 17019,
    ],
    years: [
      "2011",
      "2012",
      "2013",
      "2014",
      "2015",
      "2016",
      "2017",
      "2018",
      "2019",
      "2020",
      "2021",
      "2022",
      "2023",
    ],
  },
  race_data: [
    {
      percentage: 51.69,
      population: 8797,
      race: "White",
    },
    {
      percentage: 34.63,
      population: 5893,
      race: "Black or African American",
    },
    {
      percentage: 0.34,
      population: 57,
      race: "Native American",
    },
    {
      percentage: 2.05,
      population: 348,
      race: "Asian",
    },
    {
      percentage: 0.0,
      population: 0,
      race: "Native Hawaiian or Pacific Islander",
    },
    {
      percentage: 1.57,
      population: 267,
      race: "Other race",
    },
    {
      percentage: 9.72,
      population: 1654,
      race: "Two or more races",
    },
    {
      percentage: 9.21,
      population: 1567,
      race: "Hispanic or Latino",
    },
  ],
  total_population: 17019,
};
