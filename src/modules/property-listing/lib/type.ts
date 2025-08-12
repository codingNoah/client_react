import { z } from "zod";

export const dealStructureSchema = z.object({
    listingPrice: z.string().min(1, "Listing price is required"),
    buyItNowPrice: z.string().min(1, "Buy it now price is required"),
    minimumOffersPrice: z.string().min(1, "Minimum offers price is required"),
    wholesaleContractAmount: z.string().min(1, "Wholesale contract amount is required"),
    afterRepairValue: z.string().min(1, "After repair value is required"),
    companyName: z.string().min(1, "Company name is required"),
    escrowOfficer: z.string().min(1, "Escrow officer is required"),
    closeOfEscrow: z.string().min(1, "Close of escrow date is required"),
    earnestMoneyDeposit1: z.string().min(1, "First earnest money deposit is required"),
    earnestMoneyDeposit2: z.string().min(1, "Second earnest money deposit is required"),
    liens: z.array(
      z.object({
        type: z.string().min(1, "Lien type is required"),
        amount: z.string().optional().default(""),
        monthlyPayment: z.string().optional().default(""),
        maturityDate: z.string().optional().default(""),
        hoaHead: z.string().optional(),
        hoaName: z.string().optional(),
      }),
    ).default([]),
})


export type UploadStatus = "uploading" | "complete" | "error";

export interface FileUpload {
  file: File;
  progress: number;
  status: UploadStatus;
  id: string;
}

export interface DocumentFile {
  name: string;
  id: string;
  uploadDate: string;
}

export interface DocumentTypeWithFiles {
  type: string;
  files: DocumentFile[];
}





