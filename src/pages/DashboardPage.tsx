import { Card } from "@/components/ui/card";
import UploadExperiments from "@/experiments/uploads/UploadExperiments";
import { useBuyboxSheet } from "@/modules/buybox/context/BuyboxSheetContext";
import { BuyboxWrapper } from "@/modules/buybox/ui/Wrapper";
import BuyboxSection from "@/modules/profile/components/BuyboxSection";

function DashboardPage() {
  const { openBuybox } = useBuyboxSheet();

  return (
    <div className="h-full w-full space-y-6 overflow-y-auto p-4">
      <Card className="bg-card p-4">Dashboard</Card>
      <BuyboxWrapper />
      <button
        onClick={() => {
          openBuybox({ mode: "NEW_BUYER", isForSelf: false });
        }}
      >
        Open Buybox
      </button>
    </div>
  );
}

export default DashboardPage;
