import { Card } from "@/components/ui/card";
import UploadExperiments from "@/experiments/uploads/UploadExperiments";

function DashboardPage() {
  return (
    <div className="h-full w-full space-y-6 overflow-y-auto p-4">
      <Card className="bg-card p-4">Dashboard</Card>
      <UploadExperiments entityId="demo-entity" />
    </div>
  );
}

export default DashboardPage;
