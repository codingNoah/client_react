import { Card, CardContent } from "@/components/ui/card";
import DefaultPropertyCard from "../components/DefaultPropertyCard";
import { usePropertyViewContext } from "../context/PropertyViewContext";
import PropertyTableView from "../components/PropertyTableView";
import { useGetMyPropertiesQuery } from "@/redux/api/property/propertyApi";

export default function DraftProperties() {
  const { view } = usePropertyViewContext();
  const {
    data: responseData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetMyPropertiesQuery({
    status: "draft",
  });

  console.log("responseData", responseData?.data);
  return (
    <>
      {view === "grid" ? (
        isLoading || isFetching ? (
          <div className="text-center">Loading...</div>
        ) : (
          <Card className="w-full p-1">
            <CardContent className="flex flex-wrap gap-4 p-1 md:p-2">
              {responseData?.data?.map((property, index) => (
                <DefaultPropertyCard
                  owner={property.owner}
                  property={property.property}
                  key={index}
                />
              ))}
            </CardContent>
          </Card>
        )
      ) : isLoading || isFetching ? (
        <div className="text-center">Loading...</div>
      ) : (
        <div className="bg-card text-card-foreground">
          <PropertyTableView properties={responseData?.data} />
        </div>
      )}
    </>
  );
}
