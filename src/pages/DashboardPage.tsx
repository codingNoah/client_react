import { Card } from "@/components/ui/card";
import FabricTest from "@/modules/setting/Tabs/test";

function DashboardPage() {
  return (
    <Card className="bg-card flex h-full w-full items-center justify-center">
      Dashboard
      <FabricTest />
    </Card>
  );
}

export default DashboardPage;
