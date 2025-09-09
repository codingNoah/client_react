import type { BuyerDetail } from "@/redux/api/buybox/buyboxAPI";
import type { UserBuyer } from "@/redux/api/buybox/buyboxTypes";

export type BuyboxMode = "NEW_BUYER" | "ADD_TO_EXISTING" | "EDIT";

export interface ExistingBuyer {
  id: string;
  name: string; // Combined display name
}

export interface OpenBuyboxConfig {
  mode: BuyboxMode;
  isForSelf: boolean;
  existingBuyer?: BuyerDetail; // required for ADD_TO_EXISTING / EDIT
  preloadBuybox?: any; // Partial<MergedFormData>
  onComplete?: (result: SubmitResult) => void;
}

export interface SubmitResult {
  mode: BuyboxMode;
  data: any; // MergedFormData
}
