import { expertiseData } from "@/components/shared/ExpertiseSelect";
import { z } from "zod";
const propertyTypeSchema = z.object({
  single_family: z.boolean().optional(),
  condo_town_house: z.boolean().optional(),
  multi_family_2_4: z.boolean().optional(),
  multi_family_5_plus: z.boolean().optional(),
  land: z.boolean().optional(),
  mobile_home: z.boolean().optional(),
  mobile_home_parks: z.boolean().optional(),
  portfolio: z.boolean().optional(),
  rv_park: z.boolean().optional(),
});

const dealTypeSchema = z.object({
  cash: z.boolean().optional(),
  creative: z.boolean().optional(),
});

const experienceSchema = z.enum(
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10_plus"],
  {
    required_error: "Experience level is required.",
  },
);

export const leadGeneratorSchema = z.object({
  strategy_type: z
    .object({
      inbound: z.boolean().optional(),
      outbound: z.boolean().optional(),
    })
    .refine((data) => data.inbound || data.outbound, {
      message: "Marketing strategy is required.",
    }),

  marketing_channels: z
    .object({
      sms: z.boolean().optional(),
      cold_call: z.boolean().optional(),
      email: z.boolean().optional(),
      direct_mail: z.boolean().optional(),
      ppc: z.boolean().optional(),
      facebook: z.boolean().optional(),
      youtube: z.boolean().optional(),
      seo: z.boolean().optional(),
      tiktok: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Please select at least one marketing channel.",
    }),

  property_type: propertyTypeSchema.refine(
    (data) => Object.values(data).some(Boolean),
    {
      message: "Please select at least one property type.",
    },
  ),

  deal_type: dealTypeSchema.refine((data) => data.cash || data.creative, {
    message: "Please select at least one deal type.",
  }),

  mls: z
    .object({
      on_market: z.boolean().optional(),
      off_market: z.boolean().optional(),
    })
    .refine((data) => data.on_market || data.off_market, {
      message: "MLS status is required.",
    }),
  experience: experienceSchema,
  willing_to_join_venture: z.boolean().optional(),
});

export type TLeadGeneratorSchema = z.infer<typeof leadGeneratorSchema>;

export const leadGeneratorFormOptionsData = {
  strategy_type: {
    label: "Marketing Strategy",
    options: [
      { label: "Inbound", value: "inbound" },
      { label: "Outbound", value: "outbound" },
    ],
  },
  marketing_channels: {
    label: "Marketing Channels",
    options: [
      { label: "SMS", value: "sms" },
      { label: "Cold Call", value: "cold_call" },
      { label: "Email", value: "email" },
      { label: "Direct Mail", value: "direct_mail" },
      { label: "PPC", value: "ppc" },
      { label: "Facebook", value: "facebook" },
      { label: "YouTube", value: "youtube" },
      { label: "SEO", value: "seo" },
      { label: "TikTok", value: "tiktok" },
    ],
  },
  property_type: {
    label: "Property Type",
    options: [
      { label: "Single Family", value: "single_family" },
      { label: "Condo/Town house", value: "condo_town_house" },
      { label: "Multi Family 2- 4", value: "multi_family_2_4" },
      { label: "Multi Family 5+", value: "multi_family_5_plus" },
      { label: "Land", value: "land" },
      { label: "Mobile Home", value: "mobile_home" },
      { label: "Mobile Home Parks", value: "mobile_home_parks" },
      { label: "Portfolio", value: "portfolio" },
      { label: "RV Park", value: "rv_park" },
    ],
  },
  deal_type: {
    label: "Deal Type",
    options: [
      { label: "Cash", value: "cash" },
      { label: "Creative", value: "creative" },
    ],
  },
  mls: {
    label: "MLS",
    options: [
      { label: "On Market", value: "on_market" },
      { label: "Off Market", value: "off_market" },
    ],
  },
  experience: {
    label: "Experience",
    options: [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
      { label: "3", value: "3" },
      { label: "4", value: "4" },
      { label: "5", value: "5" },
      { label: "6", value: "6" },
      { label: "7", value: "7" },
      { label: "8", value: "8" },
      { label: "9", value: "9" },
      { label: "10+", value: "10_plus" },
    ],
  },
};

export const lenderSchema = z.object({
  // Kept as an enum per your request
  loan_type: z.enum(
    ["hard_money_lender", "personal_loan", "mortgage_loan", "home_equity_loan"],
    {
      required_error: "Loan type is required.",
    },
  ),

  // Using the existing dealTypeSchema component
  deal_type: dealTypeSchema.refine((data) => data.cash || data.creative, {
    message: "Deal type is required.",
  }),

  // Changed to an inline object, not a new component
  mls: z
    .object({
      on_market: z.boolean().optional(),
      off_market: z.boolean().optional(),
    })
    .refine((data) => data.on_market || data.off_market, {
      message: "MLS status is required.",
    }),

  // Using the existing experienceSchema component
  experience: experienceSchema,

  // Renamed and made optional
  willing_to_join_venture: z.boolean().optional(),
});

export type TLenderSchema = z.infer<typeof lenderSchema>;

export const lenderFormOptionsData = {
  loan_type: {
    label: "Loan Type",
    options: [
      { label: "Hard Money Lender", value: "hard_money_lender" },
      { label: "Personal Loan", value: "personal_loan" },
      { label: "Mortgage Loan", value: "mortgage_loan" },
      { label: "Home Equity Loan", value: "home_equity_loan" },
    ],
  },
  deal_type: {
    label: "Deal Type",
    options: [
      { label: "Cash", value: "cash" },
      { label: "Creative", value: "creative" },
    ],
  },
  mls: {
    label: "MLS",
    options: [
      { label: "On Market", value: "on_market" },
      { label: "Off Market", value: "off_market" },
    ],
  },
  experience: {
    label: "Experience",
    options: [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
      { label: "3", value: "3" },
      { label: "4", value: "4" },
      { label: "5", value: "5" },
      { label: "6", value: "6" },
      { label: "7", value: "7" },
      { label: "8", value: "8" },
      { label: "9", value: "9" },
      { label: "10+", value: "10_plus" },
    ],
  },
};

export const mlsAgentSchema = z.object({
  // Renamed from mls_license
  license: z.string().min(1, { message: "Agent license is required." }),

  // Renamed and transformed from enum to an inline object
  land_type: z
    .object({
      residential: z.boolean().optional(),
      commercial: z.boolean().optional(),
      land: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Land type is required.",
    }),

  // Renamed and using the existing dealTypeSchema component
  deal_type: dealTypeSchema.refine((data) => data.cash || data.creative, {
    message: "Deal type is required.",
  }),

  // Renamed and transformed from enum to an inline object
  mls: z
    .object({
      on_market: z.boolean().optional(),
      off_market: z.boolean().optional(),
    })
    .refine((data) => data.on_market || data.off_market, {
      message: "MLS status is required.",
    }),

  // Renamed and using the existing experienceSchema component
  experience: experienceSchema,

  // Renamed and made optional
  willing_to_join_venture: z.boolean().optional(),
});

export type TMlsAgentSchema = z.infer<typeof mlsAgentSchema>;

export const mlsAgentFormOptionsData = {
  land_type: {
    label: "Land Type",
    options: [
      { label: "Residential", value: "residential" },
      { label: "Commercial", value: "commercial" },
      { label: "Land", value: "land" },
    ],
  },
  deal_type: {
    label: "Deal Type",
    options: [
      { label: "Cash", value: "cash" },
      { label: "Creative", value: "creative" },
    ],
  },
  mls: {
    label: "MLS",
    options: [
      { label: "On Market", value: "on_market" },
      { label: "Off Market", value: "off_market" },
    ],
  },
  experience: {
    label: "Experience",
    options: [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
      { label: "3", value: "3" },
      { label: "4", value: "4" },
      { label: "5", value: "5" },
      { label: "6", value: "6" },
      { label: "7", value: "7" },
      { label: "8", value: "8" },
      { label: "9", value: "9" },
      { label: "10+", value: "10_plus" },
    ],
  },
};

// Assuming dealTypeSchema and experienceSchema are already defined in this file

export const underwritingSchema = z.object({
  // Renamed and transformed from enum to an inline object
  fam_type: z
    .object({
      single_family: z.boolean().optional(),
      multi_family: z.boolean().optional(),
    })
    .refine((data) => data.single_family || data.multi_family, {
      message: "Family type is required.",
    }),

  // Renamed and using the existing dealTypeSchema component
  deal_type: dealTypeSchema.refine((data) => data.cash || data.creative, {
    message: "Deal type is required.",
  }),

  // Renamed and transformed from enum to an inline object
  mls: z
    .object({
      on_market: z.boolean().optional(),
      off_market: z.boolean().optional(),
    })
    .refine((data) => data.on_market || data.off_market, {
      message: "MLS status is required.",
    }),

  // Renamed and using the existing experienceSchema component
  experience: experienceSchema,

  // Renamed and made optional
  willing_to_join_venture: z.boolean().optional(),
});

export type TUnderwritingSchema = z.infer<typeof underwritingSchema>;

export const underwritingFormOptionsData = {
  fam_type: {
    label: "Type",
    options: [
      { label: "Single Family", value: "single_family" },
      { label: "Multi Family", value: "multi_family" },
    ],
  },
  deal_type: {
    label: "Deal Type",
    options: [
      { label: "Cash", value: "cash" },
      { label: "Creative", value: "creative" },
    ],
  },
  mls: {
    label: "MLS",
    options: [
      { label: "On Market", value: "on_market" },
      { label: "Off Market", value: "off_market" },
    ],
  },
  experience: {
    label: "Experience",
    options: [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
      { label: "3", value: "3" },
      { label: "4", value: "4" },
      { label: "5", value: "5" },
      { label: "6", value: "6" },
      { label: "7", value: "7" },
      { label: "8", value: "8" },
      { label: "9", value: "9" },
      { label: "10+", value: "10_plus" },
    ],
  },
};

export const transactionCoordinatorSchema = z.object({
  // Renamed and transformed from enum
  work_type: z
    .object({
      full_time: z.boolean().optional(),
      part_time: z.boolean().optional(),
    })
    .refine((data) => data.full_time || data.part_time, {
      message: "Work type is required.",
    }),

  // Renamed and transformed from array
  structure: z
    .object({
      cash: z.boolean().optional(),
      subject_to: z.boolean().optional(),
      seller_finance: z.boolean().optional(),
      hybrid: z.boolean().optional(),
      wraps: z.boolean().optional(),
      pre_foreclosure: z.boolean().optional(),
      foreclosure: z.boolean().optional(),
      bankruptcy: z.boolean().optional(),
      auction: z.boolean().optional(),
      probate: z.boolean().optional(),
      private_money_lending: z.boolean().optional(),
      morby_method: z.boolean().optional(),
      gator_lending: z.boolean().optional(),
      business_acquisitions: z.boolean().optional(),
      third_party_servicing_setup: z.boolean().optional(),
      self_perform: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Please select at least one transaction structure.",
    }),

  // Transformed from array; cannot use existing component due to different options
  property_type: propertyTypeSchema.refine(
    (data) => Object.values(data).some(Boolean),
    {
      message: "Please select at least one property type.",
    },
  ),

  // Transformed from array
  loan_type: z
    .object({
      fha: z.boolean().optional(),
      va: z.boolean().optional(),
      conventional: z.boolean().optional(),
      dscr: z.boolean().optional(),
      commercial: z.boolean().optional(),
      construction: z.boolean().optional(),
      usda: z.boolean().optional(),
      sba: z.boolean().optional(),
      hard_money_loan: z.boolean().optional(),
      reverse_mortgage: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Please select at least one loan type.",
    }),

  // Transformed from array
  lien_type: z
    .object({
      county_tax: z.boolean().optional(),
      irs: z.boolean().optional(),
      solar: z.boolean().optional(),
      hoa_condo: z.boolean().optional(),
      mechanics: z.boolean().optional(),
      ucc: z.boolean().optional(),
      partial_claim: z.boolean().optional(),
      down_payment_assistance: z.boolean().optional(),
      utility: z.boolean().optional(),
      child_support: z.boolean().optional(),
      court_judgment: z.boolean().optional(),
      assessment: z.boolean().optional(),
      memorandum: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Please select at least one lien type.",
    }),

  // Renamed and using the existing experienceSchema component
  experience: experienceSchema,

  // Renamed and made optional
  willing_to_join_venture: z.boolean().optional(),
});

export type TTransactionCoordinatorSchema = z.infer<
  typeof transactionCoordinatorSchema
>;

export const transactionCoordinatorFormOptionsData = {
  work_type: {
    label: "Work Type",
    options: [
      { label: "Full Time", value: "full_time" },
      { label: "Part Time", value: "part_time" },
    ],
  },
  structure: {
    label: "Transaction Structure",
    options: [
      { label: "Cash", value: "cash" },
      { label: "Subject To", value: "subject_to" },
      { label: "Seller Finance", value: "seller_finance" },
      { label: "Hybrid", value: "hybrid" },
      { label: "Wraps", value: "wraps" },
      { label: "Pre-Foreclosure", value: "pre_foreclosure" },
      { label: "Foreclosure", value: "foreclosure" },
      { label: "Bankruptcy", value: "bankruptcy" },
      { label: "Auction", value: "auction" },
      { label: "Probate", value: "probate" },
      { label: "Private Money Lending", value: "private_money_lending" },
      { label: "Morby Method", value: "morby_method" },
      { label: "Gator Lending", value: "gator_lending" },
      { label: "Business Acquisitions", value: "business_acquisitions" },
      {
        label: "Third-Party Servicing Setup",
        value: "third_party_servicing_setup",
      },
      { label: "Self Perform", value: "self_perform" },
    ],
  },
  property_type: {
    label: "Property Type",
    options: [
      { label: "Single Family", value: "single_family" },
      { label: "Multi Family 2- 4", value: "multi_family_2_4" },
      { label: "Multi Family 5+", value: "multi_family_5_plus" },
      { label: "Condos", value: "condos" },
      { label: "Land", value: "land" },
      { label: "Mobile Home Parks", value: "mobile_home_parks" },
      { label: "Portfolio", value: "portfolio" },
      { label: "RV Parks", value: "rv_parks" },
    ],
  },
  loan_type: {
    label: "Loan Type",
    options: [
      { label: "FHA", value: "fha" },
      { label: "VA", value: "va" },
      { label: "Conventional", value: "conventional" },
      { label: "DSCR", value: "dscr" },
      { label: "Commercial", value: "commercial" },
      { label: "Construction", value: "construction" },
      { label: "USDA", value: "usda" },
      { label: "SBA", value: "sba" },
      { label: "Hard Money Loan", value: "hard_money_loan" },
      { label: "Reverse Mortgage", value: "reverse_mortgage" },
    ],
  },
  lien_type: {
    label: "Lien Type",
    options: [
      { label: "County Tax", value: "county_tax" },
      { label: "IRS", value: "irs" },
      { label: "Solar", value: "solar" },
      { label: "HOA / Condo", value: "hoa_condo" },
      { label: "Mechanics", value: "mechanics" },
      { label: "UCC", value: "ucc" },
      { label: "Partial Claim", value: "partial_claim" },
      { label: "Down Payment Assistance", value: "down_payment_assistance" },
      { label: "Utility", value: "utility" },
      { label: "Child Support", value: "child_support" },
      { label: "Court Judgment", value: "court_judgment" },
      { label: "Assessment", value: "assessment" },
      { label: "Memorandum", value: "memorandum" },
    ],
  },
  experience: {
    label: "Experience",
    options: [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
      { label: "3", value: "3" },
      { label: "4", value: "4" },
      { label: "5", value: "5" },
      { label: "6", value: "6" },
      { label: "7", value: "7" },
      { label: "8", value: "8" },
      { label: "9", value: "9" },
      { label: "10+", value: "10_plus" },
    ],
  },
};

// Assuming dealTypeSchema and experienceSchema are already defined in this file

export const dispositionsSchema = z.object({
  // Renamed and transformed from enum
  role: z
    .object({
      dispositions_manager: z.boolean().optional(),
      dispositions_agent: z.boolean().optional(),
    })
    .refine((data) => data.dispositions_manager || data.dispositions_agent, {
      message: "Role selection is required.",
    }),

  // Renamed and transformed from array
  prop_type: propertyTypeSchema.refine(
    (data) => Object.values(data).some(Boolean),
    {
      message: "Please select at least one property type.",
    },
  ),

  // Renamed and transformed from array
  buyer_type: z
    .object({
      fix_flip: z.boolean().optional(),
      buy_hold: z.boolean().optional(),
      house_hackers: z.boolean().optional(),
      brrrr_investors: z.boolean().optional(),
      novation_friendly_buyers: z.boolean().optional(),
      creative_finance_buyers: z.boolean().optional(),
      seller_finance_buyers: z.boolean().optional(),
      subject_to_buyers: z.boolean().optional(),
      hedge_funds: z.boolean().optional(),
      institutional_buyers: z.boolean().optional(),
      turnkey_investors: z.boolean().optional(),
      international_buyers: z.boolean().optional(),
      land_buyers: z.boolean().optional(),
      mobile_home_park_buyers: z.boolean().optional(),
      multifamily_buyers_2_4_units: z.boolean().optional(),
      multifamily_buyers_5_plus_units: z.boolean().optional(),
      developers_builders: z.boolean().optional(),
      portfolio_buyers: z.boolean().optional(),
      note_buyers: z.boolean().optional(),
      fire_damaged_property_buyers: z.boolean().optional(),
      tear_down_redevelopment_investors: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Please select at least one buyer type.",
    }),

  // Renamed and transformed from array
  dispo_strategy: z
    .object({
      buyer_list_management: z.boolean().optional(),
      email_campaigns: z.boolean().optional(),
      text_campaigns: z.boolean().optional(),
      property_launches: z.boolean().optional(),
      open_houses_for_investors: z.boolean().optional(),
      jv_collaboration: z.boolean().optional(),
      negotiating_buyer_offers: z.boolean().optional(),
      contract_assignment: z.boolean().optional(),
      double_close_coordination: z.boolean().optional(),
      mls_to_cash_buyer_conversions: z.boolean().optional(),
      retail_exit_strategy: z.boolean().optional(),
      relationship_management: z.boolean().optional(),
      investor_relations: z.boolean().optional(),
      creating_buzz_scarcity: z.boolean().optional(),
      buyer_follow_up_systems: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Please select at least one strategy or skill.",
    }),

  // Renamed and using the existing experienceSchema component
  experience: experienceSchema,

  // Renamed and made optional
  willing_to_join_venture: z.boolean().optional(),
});

export type TDispositionsSchema = z.infer<typeof dispositionsSchema>;

export const dispositionsFormOptionsData = {
  role: {
    label: "Select Role",
    options: [
      { label: "Dispositions Manager", value: "dispositions_manager" },
      { label: "Dispositions Agent", value: "dispositions_agent" },
    ],
  },
  prop_type: {
    label: "Property Type",
    options: [
      { label: "Single Family", value: "single_family" },
      { label: "Multi Family 2- 4", value: "multi_family_2_4" },
      { label: "Multi Family 5+", value: "multi_family_5_plus" },
      { label: "Condos", value: "condos" },
      { label: "Land", value: "land" },
      { label: "Mobile Home Parks", value: "mobile_home_parks" },
      { label: "Portfolio", value: "portfolio" },
      { label: "RV Parks", value: "rv_parks" },
    ],
  },
  buyer_type: {
    label: "Buyer Types / Exit Strategies",
    options: [
      { label: "Fix & Flip", value: "fix_flip" },
      { label: "Buy & Hold", value: "buy_hold" },
      { label: "House Hackers", value: "house_hackers" },
      { label: "BRRRR Investors", value: "brrrr_investors" },
      { label: "Novation-Friendly Buyers", value: "novation_friendly_buyers" },
      { label: "Creative Finance Buyers", value: "creative_finance_buyers" },
      { label: "Seller Finance Buyers", value: "seller_finance_buyers" },
      { label: "Subject-To Buyers", value: "subject_to_buyers" },
      { label: "Hedge Funds", value: "hedge_funds" },
      { label: "Institutional Buyers", value: "institutional_buyers" },
      { label: "Turnkey Investors", value: "turnkey_investors" },
      { label: "International Buyers", value: "international_buyers" },
      { label: "Land Buyers", value: "land_buyers" },
      { label: "Mobile Home Park Buyers", value: "mobile_home_park_buyers" },
      {
        label: "Multifamily Buyers (2–4 Units)",
        value: "multifamily_buyers_2_4_units",
      },
      {
        label: "Multifamily Buyers (5+ Units)",
        value: "multifamily_buyers_5_plus_units",
      },
      { label: "Developers / Builders", value: "developers_builders" },
      { label: "Portfolio Buyers", value: "portfolio_buyers" },
      { label: "Note Buyers", value: "note_buyers" },
      {
        label: "Fire-Damaged Property Buyers",
        value: "fire_damaged_property_buyers",
      },
      {
        label: "Tear-Down & Redevelopment Investors",
        value: "tear_down_redevelopment_investors",
      },
    ],
  },
  dispo_strategy: {
    label: "Dispo Strategy & Skills",
    options: [
      { label: "Buyer List Management", value: "buyer_list_management" },
      { label: "Email Campaigns", value: "email_campaigns" },
      { label: "Text Campaigns", value: "text_campaigns" },
      { label: "Property Launches", value: "property_launches" },
      {
        label: "Open Houses for Investors",
        value: "open_houses_for_investors",
      },
      { label: "JV Collaboration", value: "jv_collaboration" },
      { label: "Negotiating Buyer Offers", value: "negotiating_buyer_offers" },
      { label: "Contract Assignment", value: "contract_assignment" },
      {
        label: "Double Close Coordination",
        value: "double_close_coordination",
      },
      {
        label: "MLS-to-Cash Buyer Conversions",
        value: "mls_to_cash_buyer_conversions",
      },
      { label: "Retail Exit Strategy", value: "retail_exit_strategy" },
      { label: "Relationship Management", value: "relationship_management" },
      { label: "Investor Relations", value: "investor_relations" },
      { label: "Creating Buzz / Scarcity", value: "creating_buzz_scarcity" },
      { label: "Buyer Follow-Up Systems", value: "buyer_follow_up_systems" },
    ],
  },
  experience: {
    label: "Experience",
    options: [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
      { label: "3", value: "3" },
      { label: "4", value: "4" },
      { label: "5", value: "5" },
      { label: "6", value: "6" },
      { label: "7", value: "7" },
      { label: "8", value: "8" },
      { label: "9", value: "9" },
      { label: "10+", value: "10_plus" },
    ],
  },
};

export const acquisitionsSchema = z.object({
  // Renamed and transformed from enum
  role: z
    .object({
      lead_manager: z.boolean().optional(),
      acquisitions_manager: z.boolean().optional(),
    })
    .refine((data) => data.lead_manager || data.acquisitions_manager, {
      message: "Role selection is required.",
    }),

  // Renamed and transformed from array
  prop_type: propertyTypeSchema.refine(
    (data) => Object.values(data).some(Boolean),
    {
      message: "Please select at least one property type.",
    },
  ),

  // Renamed and transformed from array
  seller_situations: z
    .object({
      bankruptcy: z.boolean().optional(),
      code_violations: z.boolean().optional(),
      divorce_sales: z.boolean().optional(),
      evictions: z.boolean().optional(),
      fire_damaged_homes: z.boolean().optional(),
      hoarder_houses: z.boolean().optional(),
      inherited_portfolios: z.boolean().optional(),
      low_or_no_equity_properties: z.boolean().optional(),
      out_of_state_sellers: z.boolean().optional(),
      pre_foreclosures: z.boolean().optional(),
      probate_inheritance: z.boolean().optional(),
      relocations_job_transfers: z.boolean().optional(),
      reverse_mortgages: z.boolean().optional(),
      short_sales: z.boolean().optional(),
      squatter_situations: z.boolean().optional(),
      tax_delinquent_properties: z.boolean().optional(),
      tenant_occupied: z.boolean().optional(),
      tired_landlords: z.boolean().optional(),
      vacant_or_zombie_properties: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Please select at least one seller situation.",
    }),

  // Renamed and transformed from array
  deal_type: z
    .object({
      cash_deals: z.boolean().optional(),
      commercial_acquisitions: z.boolean().optional(),
      creative_finance: z.boolean().optional(),
      seller_finance: z.boolean().optional(),
      subject_to: z.boolean().optional(),
      hybrid: z.boolean().optional(),
      double_closes: z.boolean().optional(),
      hybrid_structures: z.boolean().optional(),
      land_acquisitions: z.boolean().optional(),
      lease_options: z.boolean().optional(),
      mobile_home_acquisitions: z.boolean().optional(),
      multi_family_deals: z.boolean().optional(),
      novations: z.boolean().optional(),
      on_market_mls_offers: z.boolean().optional(),
      option_contracts: z.boolean().optional(),
      reos_bank_owned: z.boolean().optional(),
      wholesale_assignments: z.boolean().optional(),
      wrap_mortgages: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Please select at least one deal type.",
    }),

  // Renamed and transformed from array
  skill_set: z
    .object({
      arv_comps: z.boolean().optional(),
      contract_preparation: z.boolean().optional(),
      coordinating_walkthroughs_photos: z.boolean().optional(),
      cross_team_communication_tc_dispo: z.boolean().optional(),
      crm_pipeline_management: z.boolean().optional(),
      deal_analysis_underwriting: z.boolean().optional(),
      negotiation_objection_handling: z.boolean().optional(),
      offer_structuring: z.boolean().optional(),
      price_anchoring: z.boolean().optional(),
      rapport_building_with_sellers: z.boolean().optional(),
      repair_estimate_calculations: z.boolean().optional(),
      seller_objection_handling: z.boolean().optional(),
      title_lien_review: z.boolean().optional(),
    })
    .refine((data) => Object.values(data).some(Boolean), {
      message: "Please select at least one skillset.",
    }),

  // Renamed and using the existing experienceSchema component
  experience: experienceSchema,

  // Renamed and made optional
  willing_to_join_venture: z.boolean().optional(),
});

export type TAcquisitionsSchema = z.infer<typeof acquisitionsSchema>;

export const acquisitionsFormOptionsData = {
  role: {
    label: "Select Role",
    options: [
      { label: "Lead Manager", value: "lead_manager" },
      { label: "Acquisitions Manager", value: "acquisitions_manager" },
    ],
  },
  prop_type: {
    label: "Property Type",
    options: [
      { label: "Single Family", value: "single_family" },
      { label: "Multi Family 2- 4", value: "multi_family_2_4" },
      { label: "Multi Family 5+", value: "multi_family_5_plus" },
      { label: "Condos", value: "condos" },
      { label: "Land", value: "land" },
      { label: "Mobile Home Parks", value: "mobile_home_parks" },
      { label: "Portfolio", value: "portfolio" },
      { label: "RV Parks", value: "rv_parks" },
    ],
  },
  seller_situations: {
    label: "Seller Situations",
    options: [
      { label: "Bankruptcy", value: "bankruptcy" },
      { label: "Code Violations", value: "code_violations" },
      { label: "Divorce Sales", value: "divorce_sales" },
      { label: "Evictions", value: "evictions" },
      { label: "Fire-Damaged Homes", value: "fire_damaged_homes" },
      { label: "Hoarder Houses", value: "hoarder_houses" },
      { label: "Inherited Portfolios", value: "inherited_portfolios" },
      {
        label: "Low or No Equity Properties",
        value: "low_or_no_equity_properties",
      },
      { label: "Out-of-State Sellers", value: "out_of_state_sellers" },
      { label: "Pre-Foreclosures", value: "pre_foreclosures" },
      { label: "Probate / Inheritance", value: "probate_inheritance" },
      {
        label: "Relocations / Job Transfers",
        value: "relocations_job_transfers",
      },
      { label: "Reverse Mortgages", value: "reverse_mortgages" },
      { label: "Short Sales", value: "short_sales" },
      { label: "Squatter Situations", value: "squatter_situations" },
      {
        label: "Tax Delinquent Properties",
        value: "tax_delinquent_properties",
      },
      { label: "Tenant-Occupied", value: "tenant_occupied" },
      { label: "Tired Landlords", value: "tired_landlords" },
      {
        label: "Vacant or Zombie Properties",
        value: "vacant_or_zombie_properties",
      },
    ],
  },
  deal_type: {
    label: "Deal Type",
    options: [
      { label: "Cash Deals", value: "cash_deals" },
      { label: "Commercial Acquisitions", value: "commercial_acquisitions" },
      { label: "Creative Finance", value: "creative_finance" },
      { label: "Seller Finance", value: "seller_finance" },
      { label: "Subject-To", value: "subject_to" },
      { label: "Hybrid", value: "hybrid" },
      { label: "Double Closes", value: "double_closes" },
      { label: "Hybrid Structures", value: "hybrid_structures" },
      { label: "Land Acquisitions", value: "land_acquisitions" },
      { label: "Lease Options", value: "lease_options" },
      { label: "Mobile Home Acquisitions", value: "mobile_home_acquisitions" },
      { label: "Multi-Family Deals", value: "multi_family_deals" },
      { label: "Novations", value: "novations" },
      { label: "On-Market / MLS Offers", value: "on_market_mls_offers" },
      { label: "Option Contracts", value: "option_contracts" },
      { label: "REOs / Bank-Owned", value: "reos_bank_owned" },
      { label: "Wholesale Assignments", value: "wholesale_assignments" },
      { label: "Wrap Mortgages", value: "wrap_mortgages" },
    ],
  },
  skill_set: {
    label: "Skillset",
    options: [
      { label: "ARV & Comps", value: "arv_comps" },
      { label: "Contract Preparation", value: "contract_preparation" },
      {
        label: "Coordinating Walkthroughs / Photos",
        value: "coordinating_walkthroughs_photos",
      },
      {
        label: "Cross-Team Communication (TC/Dispo)",
        value: "cross_team_communication_tc_dispo",
      },
      { label: "CRM & Pipeline Management", value: "crm_pipeline_management" },
      {
        label: "Deal Analysis & Underwriting",
        value: "deal_analysis_underwriting",
      },
      {
        label: "Negotiation & Objection Handling",
        value: "negotiation_objection_handling",
      },
      { label: "Offer Structuring", value: "offer_structuring" },
      { label: "Price Anchoring", value: "price_anchoring" },
      {
        label: "Rapport Building with Sellers",
        value: "rapport_building_with_sellers",
      },
      {
        label: "Repair Estimate Calculations",
        value: "repair_estimate_calculations",
      },
      {
        label: "Seller Objection Handling",
        value: "seller_objection_handling",
      },
      { label: "Title & Lien Review", value: "title_lien_review" },
    ],
  },
  experience: {
    label: "Experience",
    options: [
      { label: "1", value: "1" },
      { label: "2", value: "2" },
      { label: "3", value: "3" },
      { label: "4", value: "4" },
      { label: "5", value: "5" },
      { label: "6", value: "6" },
      { label: "7", value: "7" },
      { label: "8", value: "8" },
      { label: "9", value: "9" },
      { label: "10+", value: "10_plus" },
    ],
  },
};
// ... all your other schema imports

// --- Step 1: Define a schema for each possible selection ---
const complexRoleValues = [
  "acquisition",
  "disposition",
  "lead_generator",
  "underwriting",
  "lender",
  "transaction_coordinator",
  "mls_agent",
] as const;

// --- Step 2: Automatically generate the list of all other ("simple") roles ---
const allExpertiseValues = Object.values(expertiseData).flatMap((group) =>
  group.map((item) => item.value),
);

const simpleExpertiseValues = allExpertiseValues.filter(
  (value) => !(complexRoleValues as readonly string[]).includes(value),
) as [string, ...string[]]; // Type assertion for Zod's non-empty enum requirement
// A. Schemas for the COMPLEX roles
const acquisitionFormSchema = z.object({
  selected_expertise: z.literal("acquisition"),
  acquisition: acquisitionsSchema,
});
const dispositionFormSchema = z.object({
  selected_expertise: z.literal("disposition"),
  disposition: dispositionsSchema,
});
const leadGeneratorFormSchema = z.object({
  selected_expertise: z.literal("lead_generator"),
  lead_generator: leadGeneratorSchema,
});
const underwritingFormSchema = z.object({
  selected_expertise: z.literal("underwriting"),
  underwriting: underwritingSchema,
});
const lenderFormSchema = z.object({
  selected_expertise: z.literal("lender"),
  lender: lenderSchema,
});
const transactionCoordinatorFormSchema = z.object({
  selected_expertise: z.literal("transaction_coordinator"),
  transaction_coordinator: transactionCoordinatorSchema,
});
const mlsAgentFormSchema = z.object({
  selected_expertise: z.literal("mls_agent"),
  mls_agent: mlsAgentSchema,
});

// B. A SINGLE generic schema for ALL OTHER roles
const simpleExpertiseFormSchema = z.object({
  selected_expertise: z.enum(simpleExpertiseValues),
});

// --- Step 4: Assemble the final discriminated union ---
export const expertiseSchema = z.discriminatedUnion(
  "selected_expertise",
  [
    // List all your complex form schemas
    acquisitionFormSchema,
    dispositionFormSchema,
    leadGeneratorFormSchema,
    underwritingFormSchema,
    lenderFormSchema,
    transactionCoordinatorFormSchema,
    mlsAgentFormSchema,

    // Add the one generic schema that handles all other roles
    simpleExpertiseFormSchema,
  ],
  // Custom error message for when nothing is selected
  {
    errorMap: (issue, ctx) => {
      if (issue.code === "invalid_union_discriminator") {
        return { message: "Please select an expertise." };
      }
      return { message: ctx.defaultError };
    },
  },
);
export type TExpertiseSchema = z.infer<typeof expertiseSchema>;

const expertiseOptionData = {
  lead_generator: leadGeneratorFormOptionsData,
  lender: lenderFormOptionsData,
  mls_agent: mlsAgentFormOptionsData,
  underwriting: underwritingFormOptionsData,
  transaction_coordinator: transactionCoordinatorFormOptionsData,
  disposition: dispositionsFormOptionsData,
  acquisition: acquisitionsFormOptionsData,
};

/**
 * This function retrieves the label for a given key path within a selected expertise.
 *
 * @param selectedExpertise - The selected expertise area (e.g., "disposition").
 * @param path - A string representing the path to the desired key (e.g., "buyer_type.novation_friendly_buyers").
 * @returns The label corresponding to the key, or null if not found.
 */
export const getExpertiseDataLabel = (
  selectedExpertise?: string,
  path?: string,
) => {
  console.log(
    `getExpertiseDataLabel called with selectedExpertise: ${selectedExpertise}, path: ${path}`,
  );
  if (!selectedExpertise || !path) {
    return null;
  }
  // Select the appropriate data source based on the selected expertise
  const expertiseDetails = expertiseOptionData[selectedExpertise];
  if (!expertiseDetails) {
    return null;
  }

  // Split the path into keys
  const keys = path.split(".");
  if (keys.length < 2) {
    return null;
  }

  // Navigate to the relevant options array
  const optionsData = expertiseDetails[keys[1]];
  if (!optionsData || !optionsData.options) {
    return null;
  }

  // Find the matching option and return its label
  const option = optionsData.options.find((opt) => opt.value === keys[2]);
  return option ? option.label : null;
};
