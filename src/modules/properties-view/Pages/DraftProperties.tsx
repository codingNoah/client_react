import { Card, CardContent } from "@/components/ui/card";
import DefaultPropertyCard, {
  DefaultPropertyCardMobile,
} from "../components/DefaultPropertyCard";
import { usePropertyViewContext } from "../context/PropertyViewContext";
import PropertyTableView from "../components/PropertyTableView";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export default function DraftProperties() {
  const { view } = usePropertyViewContext();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <>
      {view == "grid" ? (
        <Card className="w-full p-1">
          <CardContent className="flex flex-wrap gap-4 p-1 md:p-2">
            {Array.from({ length: 20 }).map((_, index) =>
              isDesktop ? (
                <DefaultPropertyCard key={index} />
              ) : (
                <DefaultPropertyCardMobile key={index} />
              ),
            )}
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
