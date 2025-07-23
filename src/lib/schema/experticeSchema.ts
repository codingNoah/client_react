import { z } from "zod";

export const leadGeneratorSchema = z.object({
    // Radio buttons are best represented by an enum of the possible values.
    strategy_type: z.enum(["inbound", "outbound"], {
        required_error: "Marketing strategy is required.",
    }),

    // Checkbox groups are an array of strings.
    marketing_channels: z.array(z.string()).refine((value) => value.length > 0, {
        message: "Please select at least one marketing channel.",
    }),

    property_type: z.array(z.string()).refine((value) => value.length > 0, {
        message: "Please select at least one property type.",
    }),

    deal_type: z.array(z.string()).refine((value) => value.length > 0, {
        message: "Please select at least one deal type.",
    }),

    // Radio buttons are best represented by an enum.
    mls: z.enum(["on_market", "off_market"], {
        required_error: "MLS status is required.",
    }),

    // The dropdown radio group is also an enum.
    lead_generator_experience: z.enum([
        "1", "2", "3", "4", "5", "6", "7", "8", "9", "10_plus"
    ], {
        required_error: "Experience level is required.",
    }),

    // Standalone checkbox remains a boolean.
    lead_generator_willing_to_join_venture: z.boolean(),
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
    lead_generator_experience: {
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
    // All radio groups are best represented by an enum of the possible values.
    lenders_loan_type: z.enum(
        ["hard_money_lender", "personal_loan", "mortgage_loan", "home_equity_loan"],
        {
            required_error: "Loan type is required.",
        }
    ),

    lenders_deal_type: z.enum(["cash", "creative"], {
        required_error: "Deal type is required.",
    }),

    lenders_mls: z.enum(["on_market", "off_market"], {
        required_error: "MLS status is required.",
    }),

    lenders_experience: z.enum(
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10_plus"],
        {
            required_error: "Experience level is required.",
        }
    ),

    // A single checkbox is best represented as a boolean.
    lenders_willing_to_join_venture: z.boolean(),
});

export type TLenderSchema = z.infer<typeof lenderSchema>;


export const lenderFormOptionsData = {
    lenders_loan_type: {
        label: "Loan Type",
        options: [
            { label: "Hard Money Lender", value: "hard_money_lender" },
            { label: "Personal Loan", value: "personal_loan" },
            { label: "Mortgage Loan", value: "mortgage_loan" },
            { label: "Home Equity Loan", value: "home_equity_loan" },
        ],
    },
    lenders_deal_type: {
        label: "Deal Type",
        options: [
            { label: "Cash", value: "cash" },
            { label: "Creative", value: "creative" },
        ],
    },
    lenders_mls: {
        label: "MLS",
        options: [
            { label: "On Market", value: "on_market" },
            { label: "Off Market", value: "off_market" },
        ],
    },
    lenders_experience: {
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
    // A text input is a string. Since it's mandatory, we ensure it's not empty.
    mls_license: z.string().min(1, { message: "Agent license is required." }),

    // Radio button groups are best validated with z.enum.
    mls_agent_land_type: z.enum(["residential", "commercial", "land"], {
        required_error: "Land type is required.",
    }),

    mls_agent_deal_type: z.enum(["cash", "creative"], {
        required_error: "Deal type is required.",
    }),

    mls_agent_mls: z.enum(["on_market", "off_market"], {
        required_error: "MLS status is required.",
    }),

    mls_agent_experience: z.enum(
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10_plus"],
        {
            required_error: "Experience level is required.",
        }
    ),

    // A standalone checkbox is represented as a boolean.
    mls_agent_willing_to_join_venture: z.boolean(),
});

export type TMlsAgentSchema = z.infer<typeof mlsAgentSchema>;

export const mlsAgentFormOptionsData = {
    mls_agent_land_type: {
        label: "Land Type",
        options: [
            { label: "Residential", value: "residential" },
            { label: "Commercial", value: "commercial" },
            { label: "Land", value: "land" },
        ],
    },
    mls_agent_deal_type: {
        label: "Deal Type",
        options: [
            { label: "Cash", value: "cash" },
            { label: "Creative", value: "creative" },
        ],
    },
    mls_agent_mls: {
        label: "MLS",
        options: [
            { label: "On Market", value: "on_market" },
            { label: "Off Market", value: "off_market" },
        ],
    },
    mls_agent_experience: {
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



export const underwritingSchema = z.object({
    // Radio button groups are best validated with z.enum.
    underwriting_fam_type: z.enum(["single_family", "multi_family"], {
        required_error: "Family type is required.",
    }),

    underwriting_deal_type: z.enum(["cash", "creative"], {
        required_error: "Deal type is required.",
    }),

    underwriting_mls: z.enum(["on_market", "off_market"], {
        required_error: "MLS status is required.",
    }),

    underwriting_experience: z.enum(
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10_plus"],
        {
            required_error: "Experience level is required.",
        }
    ),

    // A standalone checkbox is represented as a boolean.
    underwriting_willing_to_join_venture: z.boolean(),
});

export type TUnderwritingSchema = z.infer<typeof underwritingSchema>;

export const underwritingFormOptionsData = {
    underwriting_fam_type: {
        label: "Type",
        options: [
            { label: "Single Family", value: "single_family" },
            { label: "Multi Family", value: "multi_family" },
        ],
    },
    underwriting_deal_type: {
        label: "Deal Type",
        options: [
            { label: "Cash", value: "cash" },
            { label: "Creative", value: "creative" },
        ],
    },
    underwriting_mls: {
        label: "MLS",
        options: [
            { label: "On Market", value: "on_market" },
            { label: "Off Market", value: "off_market" },
        ],
    },
    underwriting_experience: {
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
    // A radio button group is best validated with z.enum.
    transactions_role: z.enum(["full_time", "part_time"], {
        required_error: "Work type is required.",
    }),

    // All checkbox groups are arrays of strings, refined to ensure at least one selection.
    transition_structure: z.array(z.string()).refine((value) => value.length > 0, {
        message: "Please select at least one transaction structure.",
    }),

    property_type: z.array(z.string()).refine((value) => value.length > 0, {
        message: "Please select at least one property type.",
    }),

    loan_type: z.array(z.string()).refine((value) => value.length > 0, {
        message: "Please select at least one loan type.",
    }),

    lien_type: z.array(z.string()).refine((value) => value.length > 0, {
        message: "Please select at least one lien type.",
    }),

    // The dropdown radio group for experience.
    transactions_experience: z.enum(
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10_plus"],
        {
            required_error: "Experience level is required.",
        }
    ),

    // Standalone checkbox as a boolean.
    transaction_coordinator_willing_to_join_venture: z.boolean(),
});

export type TTransactionCoordinatorSchema = z.infer<typeof transactionCoordinatorSchema>;


export const transactionCoordinatorFormOptionsData = {
    transactions_role: {
        label: "Work Type",
        options: [
            { label: "Full Time", value: "full_time" },
            { label: "Part Time", value: "part_time" },
        ],
    },
    transition_structure: {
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
            { label: "Third-Party Servicing Setup", value: "third_party_servicing_setup" },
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
    transactions_experience: {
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


export const dispositionsSchema = z.object({
    // A radio button group is best validated with z.enum.
    dispositions_role: z.enum(
        ["dispositions_manager", "dispositions_agent"],
        {
            required_error: "Role selection is required.",
        }
    ),

    // All checkbox groups are arrays of strings, refined to ensure at least one selection.
    dispositions_prop_type: z
        .array(z.string())
        .refine((value) => value.length > 0, {
            message: "Please select at least one property type.",
        }),

    dispositions_buyer_type: z
        .array(z.string())
        .refine((value) => value.length > 0, {
            message: "Please select at least one buyer type.",
        }),

    dispositions_dispo_strategy: z
        .array(z.string())
        .refine((value) => value.length > 0, {
            message: "Please select at least one strategy or skill.",
        }),

    // The dropdown radio group for experience.
    dispositions_experience: z.enum(
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10_plus"],
        {
            required_error: "Experience level is required.",
        }
    ),

    // A standalone checkbox is represented as a boolean.
    dispositions_willing_to_join_venture: z.boolean(),
});

export type TDispositionsSchema = z.infer<typeof dispositionsSchema>;

export const dispositionsFormOptionsData = {
    dispositions_role: {
        label: "Select Role",
        options: [
            { label: "Dispositions Manager", value: "dispositions_manager" },
            { label: "Dispositions Agent", value: "dispositions_agent" },
        ],
    },
    dispositions_prop_type: {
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
    dispositions_buyer_type: {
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
            { label: "Multifamily Buyers (2–4 Units)", value: "multifamily_buyers_2_4_units" },
            { label: "Multifamily Buyers (5+ Units)", value: "multifamily_buyers_5_plus_units" },
            { label: "Developers / Builders", value: "developers_builders" },
            { label: "Portfolio Buyers", value: "portfolio_buyers" },
            { label: "Note Buyers", value: "note_buyers" },
            { label: "Fire-Damaged Property Buyers", value: "fire_damaged_property_buyers" },
            { label: "Tear-Down & Redevelopment Investors", value: "tear_down_redevelopment_investors" },
        ],
    },
    dispositions_dispo_strategy: {
        label: "Dispo Strategy & Skills",
        options: [
            { label: "Buyer List Management", value: "buyer_list_management" },
            { label: "Email Campaigns", value: "email_campaigns" },
            { label: "Text Campaigns", value: "text_campaigns" },
            { label: "Property Launches", value: "property_launches" },
            { label: "Open Houses for Investors", value: "open_houses_for_investors" },
            { label: "JV Collaboration", value: "jv_collaboration" },
            { label: "Negotiating Buyer Offers", value: "negotiating_buyer_offers" },
            { label: "Contract Assignment", value: "contract_assignment" },
            { label: "Double Close Coordination", value: "double_close_coordination" },
            { label: "MLS-to-Cash Buyer Conversions", value: "mls_to_cash_buyer_conversions" },
            { label: "Retail Exit Strategy", value: "retail_exit_strategy" },
            { label: "Relationship Management", value: "relationship_management" },
            { label: "Investor Relations", value: "investor_relations" },
            { label: "Creating Buzz / Scarcity", value: "creating_buzz_scarcity" },
            { label: "Buyer Follow-Up Systems", value: "buyer_follow_up_systems" },
        ],
    },
    dispositions_experience: {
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
    // A radio button group is best validated with z.enum.
    acquisitions_role: z.enum(["lead_manager", "acquisitions_manager"], {
        required_error: "Role selection is required.",
    }),

    // All checkbox groups are arrays of strings, refined to ensure at least one selection.
    acquisitions_prop_type: z
        .array(z.string())
        .refine((value) => value.length > 0, {
            message: "Please select at least one property type.",
        }),

    acquisitions_seller_situations: z
        .array(z.string())
        .refine((value) => value.length > 0, {
            message: "Please select at least one seller situation.",
        }),

    acquisitions_deal_type: z
        .array(z.string())
        .refine((value) => value.length > 0, {
            message: "Please select at least one deal type.",
        }),

    acquisitions_skill_set: z
        .array(z.string())
        .refine((value) => value.length > 0, {
            message: "Please select at least one skillset.",
        }),

    // The dropdown radio group for experience.
    acquisitions_experience: z.enum(
        ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10_plus"],
        {
            required_error: "Experience level is required.",
        }
    ),

    // A standalone checkbox is represented as a boolean.
    acquisitions_willing_to_join_venture: z.boolean(),
});

export type TAcquisitionsSchema = z.infer<typeof acquisitionsSchema>;


export const acquisitionsFormOptionsData = {
    acquisitions_role: {
        label: "Select Role",
        options: [
            { label: "Lead Manager", value: "lead_manager" },
            { label: "Acquisitions Manager", value: "acquisitions_manager" },
        ],
    },
    acquisitions_prop_type: {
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
    acquisitions_seller_situations: {
        label: "Seller Situations",
        options: [
            { label: "Bankruptcy", value: "bankruptcy" },
            { label: "Code Violations", value: "code_violations" },
            { label: "Divorce Sales", value: "divorce_sales" },
            { label: "Evictions", value: "evictions" },
            { label: "Fire-Damaged Homes", value: "fire_damaged_homes" },
            { label: "Hoarder Houses", value: "hoarder_houses" },
            { label: "Inherited Portfolios", value: "inherited_portfolios" },
            { label: "Low or No Equity Properties", value: "low_or_no_equity_properties" },
            { label: "Out-of-State Sellers", value: "out_of_state_sellers" },
            { label: "Pre-Foreclosures", value: "pre_foreclosures" },
            { label: "Probate / Inheritance", value: "probate_inheritance" },
            { label: "Relocations / Job Transfers", value: "relocations_job_transfers" },
            { label: "Reverse Mortgages", value: "reverse_mortgages" },
            { label: "Short Sales", value: "short_sales" },
            { label: "Squatter Situations", value: "squatter_situations" },
            { label: "Tax Delinquent Properties", value: "tax_delinquent_properties" },
            { label: "Tenant-Occupied", value: "tenant_occupied" },
            { label: "Tired Landlords", value: "tired_landlords" },
            { label: "Vacant or Zombie Properties", value: "vacant_or_zombie_properties" },
        ],
    },
    acquisitions_deal_type: {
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
    acquisitions_skill_set: {
        label: "Skillset",
        options: [
            { label: "ARV & Comps", value: "arv_comps" },
            { label: "Contract Preparation", value: "contract_preparation" },
            { label: "Coordinating Walkthroughs / Photos", value: "coordinating_walkthroughs_photos" },
            { label: "Cross-Team Communication (TC/Dispo)", value: "cross_team_communication_tc_dispo" },
            { label: "CRM & Pipeline Management", value: "crm_pipeline_management" },
            { label: "Deal Analysis & Underwriting", value: "deal_analysis_underwriting" },
            { label: "Negotiation & Objection Handling", value: "negotiation_objection_handling" },
            { label: "Offer Structuring", value: "offer_structuring" },
            { label: "Price Anchoring", value: "price_anchoring" },
            { label: "Rapport Building with Sellers", value: "rapport_building_with_sellers" },
            { label: "Repair Estimate Calculations", value: "repair_estimate_calculations" },
            { label: "Seller Objection Handling", value: "seller_objection_handling" },
            { label: "Title & Lien Review", value: "title_lien_review" },
        ],
    },
    acquisitions_experience: {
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