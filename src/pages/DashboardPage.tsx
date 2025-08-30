import { Card } from "@/components/ui/card";
import UploadExperiments from "@/experiments/uploads/UploadExperiments";
import { BuyboxWrapper } from "@/modules/buybox/ui/Wrapper";
import BuyboxSection from "@/modules/profile/components/BuyboxSection";

function DashboardPage() {
  return (
    <div className="h-full w-full space-y-6 overflow-y-auto p-4">
      <Card className="bg-card p-4">Dashboard</Card>
      <BuyboxWrapper />
    </div>
  );
}

export default DashboardPage;
