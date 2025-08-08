import { Card, CardContent } from "@/components/ui/card";
import DefaultPropertyCard from "../components/DefaultPropertyCard";
import { usePropertyViewContext } from "../context/PropertyViewContext";
import PropertyTableView from "../components/PropertyTableView";

export default function DraftProperties() {
  const { view } = usePropertyViewContext();

  return (
    <>
      {view == "grid" ? (
        <Card className="w-full p-1">
          <CardContent className="flex flex-wrap gap-4 p-1 md:p-2">
            {Array.from({ length: 20 }).map((_, index) => (
              <DefaultPropertyCard key={index} />
            ))}
          </CardContent>
        </Card>
      ) : (
        <div className="bg-card text-card-foreground">
          <PropertyTableView />
        </div>
      )}
    </>
  );
}
