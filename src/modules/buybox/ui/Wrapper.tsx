import { Button } from "@/components/ui/button";
import { useBuyboxSheet } from "../context/BuyboxSheetContext";
import { BuyboxOverlay } from "./BuyboxOverlay";

export function BuyboxWrapper() {
  const { openBuybox } = useBuyboxSheet();
  return (
    <div>
      <Button
        variant="outline"
        onClick={() =>
          openBuybox({
            mode: "NEW_BUYER",
            isForSelf: true,
          })
        }
      >
        New Buy Box
      </Button>
      <BuyboxOverlay />
    </div>
  );
}
