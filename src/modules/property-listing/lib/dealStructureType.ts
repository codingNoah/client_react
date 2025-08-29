// export type DealType = "cash" | "creative";

// export type CreativeStructure = "subject_to" | "seller_finance" | "hybrid";

// export type ArrearsObligation = "seller" | "buyer" | "wholesaler" | "split";

// export interface DealStructure {
//   // Discriminator
//   dealType: DealType;

//   // Only when dealType = 'Creative'
//   creativeStructure?: CreativeStructure;

//   // Common to Cash and Creative
//   listingPrice?: number; // form: listing_price
//   buyItNowPrice?: number; // form: buy_it_now_price
//   minOffersPrice?: number; // form: min_offers_price

//   // Cash-only (shown only on Cash page)
//   wholesaleContractAmt?: number; // form: wholesale_contract_amt
//   repairValue?: number; // form: repair_value (ARV)
//   inspectionPeriodDays?: number; // form: inspection_period

//   // Creative-only: Contract Details (shown for any Creative structure)
//   contractPrice?: number; // form: contract_price (auto-calculated in UI)
//   assignmentFee?: number; // form: assignment_fee
//   cashToSeller?: number; // form: cash_to_seller
//   agentCommission?: number; // form: agent_commission
//   totalEntryFee?: number; // form: total_entry_fee (auto-calculated in UI)

//   // HOA (common across Cash and Creative)
//   hoaAmountMonthly?: number; // form: hoa_amount (readonly in UI)
//   hoaHead?: string; // form: hoa_head
//   hoaName?: string; // form: hoa_name

//   // Liens (common across Cash and Creative)
//   liens?: Lien[];

//   // Creative-only: Subject To / Hybrid (Bank Loan Information + dynamics)
//   bankLoanInfo?: BankLoanInfo;

//   // Creative-only: Seller Finance / Hybrid
//   sellerFinance?: SellerFinanceInfo;
// }

// export interface Lien {
//   // Dropdown category chosen in UI (e.g., 'Tax', 'HOA', 'Mechanics', 'Other')
//   category: string;

//   // If category is 'Other' (or a non-standard/custom), this stores the custom name
//   customTypeName?: string;

//   // Monetary details
//   loanAmount?: number; // per-row amount
//   monthlyPayment?: number;
//   maturityDate?: string; // YYYY-MM-DD

//   // Optional unique row identifier (when present from server)
//   uniqueId?: string;
// }

// export interface BankLoanInfo {
//   // Bank Loan Information (Subject To / Hybrid)
//   loanBalance?: number; // form: loan_balance
//   loanType?: string; // form: loan_type
//   loanMaturityDate?: string; // form: loan_maturity_date (YYYY-MM-DD)
//   loanInterestRate?: number; // % (form: loan_interest_rate)

//   arrears?: number; // form: arrears
//   arrearsObligation?: ArrearsObligation; // form: arrears_obligation
//   arrearsSplit?: ArrearsSplit; // only when arrearsObligation = 'Split'

//   lenderBankName?: string; // form: lender_bank_name

//   // PITI block
//   piti?: PitiBlock;

//   // Escrow shortage (toggleable block)
//   escrowShortage?: EscrowShortage;

//   // Optional additional positions (toggleable blocks)
//   secondPositionLoan?: PositionLoan;
//   thirdPositionLoan?: PositionLoan;
// }

// export interface ArrearsSplit {
//   // Percentages capped to a total of 100 in UI;
//   // amounts capped to arrears total in UI.
//   sellerSharePercentage?: number; // form: seller_share_percentage
//   sellerShareAmount?: number; // form: seller_share_amount

//   buyerSharePercentage?: number; // form: buyer_share_percentage
//   buyerShareAmount?: number; // form: buyer_share_amount

//   wholesalerSharePercentage?: number; // form: wholesaler_share_percentage
//   wholesalerShareAmount?: number; // form: wholesaler_share_amount
// }

// export interface PitiBlock {
//   // Note: UI field name is "principle"; model uses "principal".
//   principal?: number; // form name: principle
//   interest?: number; // form: interest
//   taxes?: number; // form: taxes
//   insurance?: number; // form: insurance
//   escrow?: number; // form: escrow (UI auto = taxes + insurance unless edited)
//   pmi?: number; // form: private_mortgage_insurance
//   pitiTotal?: number; // form: piti_total (UI auto = principal + interest + escrow)
// }

// export interface EscrowShortage {
//   monthlyEscrowShortage?: number; // form: monthly_escrow_shortage
//   totalEscrowShortage?: number; // form: total_escrow_shortage (can be negative)
// }

// export interface PositionLoan {
//   loanAmount?: number;
//   principal?: number;
//   interestAmount?: number;
//   interestRate?: number; // %
// }

// export interface SellerFinanceInfo {
//   loanAmount?: number; // form: loan_amount
//   loanDurationMonths?: number; // form: loan_duration (values in months)
//   monthlyPayment?: number; // form: loan_monthly_payment
//   balloonAmount?: number; // form: balloon_amount
//   balloonDueDate?: string; // form: balloon_due_date (YYYY-MM-DD)
//   interestRate?: number; // form: balloon_interest_rate %
//   amortization?: string; // form: amortization (e.g., '30 Years')
//   sellerCarryTerms?: string; // form: seller_carry_terms
// }

import { z } from "zod";

export const DealTypeSchema = z.enum(["cash", "creative"]);
export type DealType = z.infer<typeof DealTypeSchema>;

export const CreativeStructureSchema = z.enum([
  "subject_to",
  "seller_finance",
  "hybrid",
]);
export type CreativeStructure = z.infer<typeof CreativeStructureSchema>;

export const ArrearsObligationSchema = z.enum([
  "seller",
  "buyer",
  "wholesaler",
  "split",
]);
export type ArrearsObligation = z.infer<typeof ArrearsObligationSchema>;

export const LienSchema = z.object({
  // Dropdown category (e.g., 'Tax', 'HOA', 'Mechanics', 'Other', or custom)
  category: z.string(),

  // If category is 'Other' or a custom type, this holds the custom name
  customTypeName: z.string().optional(),

  // Monetary details
  loanAmount: z.number().nonnegative().optional(),
  monthlyPayment: z.number().nonnegative().optional(),

  // YYYY-MM-DD
  maturityDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),

  // Optional row identifier
  uniqueId: z.string().optional(),
});
export type Lien = z.infer<typeof LienSchema>;

export const ArrearsSplitSchema = z
  .object({
    sellerSharePercentage: z.number().min(0).max(100).optional(),
    sellerShareAmount: z.number().nonnegative().optional(),

    buyerSharePercentage: z.number().min(0).max(100).optional(),
    buyerShareAmount: z.number().nonnegative().optional(),

    wholesalerSharePercentage: z.number().min(0).max(100).optional(),
    wholesalerShareAmount: z.number().nonnegative().optional(),
  })
  .superRefine((val, ctx) => {
    const s = val.sellerSharePercentage ?? 0;
    const b = val.buyerSharePercentage ?? 0;
    const w = val.wholesalerSharePercentage ?? 0;
    const sum = s + b + w;
    if (sum > 100) {
      ctx.addIssue({
        code: "custom",
        message: "Sum of percentages must be <= 100.",
        path: ["sellerSharePercentage"],
      });
    }
  });
export type ArrearsSplit = z.infer<typeof ArrearsSplitSchema>;

export const EscrowShortageSchema = z.object({
  monthlyEscrowShortage: z.number().nonnegative().optional(),
  // Can be negative per UI; allow any number
  totalEscrowShortage: z.number().optional(),
});
export type EscrowShortage = z.infer<typeof EscrowShortageSchema>;
export const PitiBlockSchema = z.object({
  // UI field named "principle"; model uses "principal"
  principal: z.number().nonnegative().optional(),
  interest: z.number().nonnegative().optional(),
  taxes: z.number().nonnegative().optional(),
  insurance: z.number().nonnegative().optional(),
  escrow: z.number().nonnegative().optional(),
  pmi: z.number().nonnegative().optional(),
  pitiTotal: z.number().nonnegative().optional(),
  escrowShortage: EscrowShortageSchema.optional(),
});
export type PitiBlock = z.infer<typeof PitiBlockSchema>;

export const PositionLoanSchema = z.object({
  loanAmount: z.number().nonnegative().optional(),
  principal: z.number().nonnegative().optional(),
  interestAmount: z.number().nonnegative().optional(),
  interestRate: z.number().nonnegative().optional(), // %
});
export type PositionLoan = z.infer<typeof PositionLoanSchema>;

export const BankLoanInfoSchema = z.object({
  loanBalance: z.number().nonnegative().optional(),
  loanType: z.string().optional(),
  loanMaturityDate: z.string().optional(),
  loanInterestRate: z.number().nonnegative().optional(), // %

  arrears: z.number().nonnegative().optional(),
  arrearsObligation: ArrearsObligationSchema.optional(),
  arrearsSplit: ArrearsSplitSchema.optional(),

  lenderBankName: z.string().optional(),

  piti: PitiBlockSchema.optional(),

  secondPositionLoan: PositionLoanSchema.optional(),
  thirdPositionLoan: PositionLoanSchema.optional(),
});
export type BankLoanInfo = z.infer<typeof BankLoanInfoSchema>;

export const SellerFinanceInfoSchema = z.object({
  loanAmount: z.number().nonnegative().optional(),
  loanDurationMonths: z.number().int().positive().optional(),
  monthlyPayment: z.number().nonnegative().optional(),
  balloonAmount: z.number().nonnegative().optional(),
  balloonDueDate: z.string().optional(),
  interestRate: z.number().nonnegative().optional(), // %
  amortization: z.string().optional(), // e.g., '30 Years'
  sellerCarryTerms: z.string().optional(),
});
export type SellerFinanceInfo = z.infer<typeof SellerFinanceInfoSchema>;

export const DealStructureSchema = z
  .object({
    // Discriminator
    dealType: DealTypeSchema,

    // Only when dealType = 'Creative'
    creativeStructure: CreativeStructureSchema.optional(),

    // Common to Cash and Creative
    listingPrice: z.number().nonnegative().optional(),
    buyItNowPrice: z.number().nonnegative().optional(),
    minOffersPrice: z.number().nonnegative().optional(),

    // Cash-only
    wholesaleContractAmt: z.number().nonnegative().optional(),
    repairValue: z.number().nonnegative().optional(),
    inspectionPeriodDays: z.string().optional(),

    // Creative-only: Contract Details
    contractPrice: z.number().nonnegative().optional(),
    assignmentFee: z.number().nonnegative().optional(),
    cashToSeller: z.number().nonnegative().optional(),
    agentCommission: z.number().nonnegative().optional(),
    totalEntryFee: z.number().nonnegative().optional(),

    // HOA (common)
    hoaAmountMonthly: z.number().nonnegative().optional(),
    hoaHead: z.string().optional(),
    hoaName: z.string().optional(),

    // Liens (common)
    liens: z.array(LienSchema).optional(),

    // Creative-only blocks
    bankLoanInfo: BankLoanInfoSchema.optional(),
    sellerFinance: SellerFinanceInfoSchema.optional(),
  })
  .superRefine((val, ctx) => {
    if (val.dealType === "creative" && !val.creativeStructure) {
      ctx.addIssue({
        code: "custom",
        message: "creativeStructure is required when dealType is Creative.",
        path: ["creativeStructure"],
      });
    }
  });

export type TDealStructure = z.infer<typeof DealStructureSchema>;
