import { MediaUpload } from "@/components/shared/MediaUpload";
import { Card } from "@/components/ui/card";
import { Wrapper } from "@/modules/buybox/ui/Wrapper";
import DefaultPropertyCard from "@/modules/properties-view/components/DefaultPropertyCard";
import PropertyBaseCard from "@/modules/properties-view/components/PropertyBaseCard";
import { PropertyViewLayout } from "@/modules/properties-view/PropertyViewLayout";

function DashboardPage() {
  return (
    <Card className="bg-card flex h-full w-full items-center justify-center">
      Dashboard
      <Wrapper />
      <DefaultPropertyCard />
    </Card>
  );
}

export default DashboardPage;
