import { z } from "zod";

export const dealStructureSchema = z.object({
  listingPrice: z.string().min(1, "Listing price is required"),
  buyItNowPrice: z.string().min(1, "Buy it now price is required"),
  minimumOffersPrice: z.string().min(1, "Minimum offers price is required"),
  wholesaleContractAmount: z
    .string()
    .min(1, "Wholesale contract amount is required"),
  afterRepairValue: z.string().min(1, "After repair value is required"),
  companyName: z.string().min(1, "Company name is required"),
  escrowOfficer: z.string().min(1, "Escrow officer is required"),
  closeOfEscrow: z.string().min(1, "Close of escrow date is required"),
  earnestMoneyDeposit1: z
    .string()
    .min(1, "First earnest money deposit is required"),
  earnestMoneyDeposit2: z
    .string()
    .min(1, "Second earnest money deposit is required"),
  liens: z
    .array(
      z.object({
        type: z.string().min(1, "Lien type is required"),
        amount: z.string().optional().default(""),
        monthlyPayment: z.string().optional().default(""),
        maturityDate: z.string().optional().default(""),
        hoaHead: z.string().optional(),
        hoaName: z.string().optional(),
      }),
    )
    .default([]),
});

export type UploadStatus = "uploading" | "complete" | "error";

export interface FileUpload {
  file: File;
  progress: number;
  status: UploadStatus;
  id: string;
}

// Minimal file shape expected for future integration (placeholder for now)
export interface DocumentFileMinimal {
  name: string;
  url: string;
  s3_key: string;
}

// Canonical keys for document types (internal identifiers)
export type DocumentTypeKey =
  | "mortgageStatement"
  | "additionalContract"
  | "additionalLiens"
  | "addendums"
  | "amendments"
  | "hoaAndCcr"
  | "insurance"
  | "jvAgreement"
  | "sellerDisclosures"
  | "inspectionReport"
  | "countyTaxStatement"
  | "nonDisclosureAgreement"
  | "solar";

// Map structure replacing legacy array-of-types-with-files
export type DocumentTypesMap = Record<DocumentTypeKey, DocumentFileMinimal[]>;

export const documentTypeLabels: Record<DocumentTypeKey, string> = {
  mortgageStatement: "Mortgage Statement",
  additionalContract: "Additional Contract",
  additionalLiens: "Additional Liens",
  addendums: "Addendums",
  amendments: "Amendments",
  hoaAndCcr: "HOA and CC&R",
  insurance: "Insurance",
  jvAgreement: "JV Agreement",
  sellerDisclosures: "Seller Disclosures",
  inspectionReport: "Inspection Report",
  countyTaxStatement: "County Tax Statement",
  nonDisclosureAgreement: "Non-Disclosure Agreement",
  solar: "Solar",
};
