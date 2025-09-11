import { Card, CardContent } from "@/components/ui/card";
import DefaultPropertyCard from "../components/DefaultPropertyCard";
import { usePropertyViewContext } from "../context/PropertyViewContext";
import PropertyTableView from "../components/PropertyTableView";
import { useGetMyPropertiesQuery } from "@/redux/api/property/propertyApi";
import type { Property } from "@/redux/api/property/propertyTypes";

export default function SharedProperties() {
  const { view } = usePropertyViewContext();
  /*
  export interface Property {
    propertyID: string;
    userID: string;
    dealType: "cash" | "creative";
    creativeStructure?: "subject_to" | "hybrid" | "seller_finance" | "";
    propertyStatus: "draft" | "published" | "archived" | "deleted";
    location: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    propertyType?: string;
    yearBuilt?: string;
    bedrooms?: string;
    bathrooms?: string;
    propertySize?: number;
    lotSize?: number;
    images?: ImageObject[];
    propertyDetails?: PropertyDetails;
    additionalInfo?: PropertyAdditionalInfo;
  
    // Dynamoose timestamps
    createdAt?: Date;
    updatedAt?: Date;
  }*/
  const properties: Property[] = [
    {
      propertyID: "1",
      userID: "user1",
      dealType: "cash",
      propertyStatus: "draft",
      location: "New York",
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      bedrooms: "3",
      bathrooms: "2",
      propertySize: 1500,
      lotSize: 5000,
      images: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      propertyID: "2",
      userID: "user2",
      dealType: "creative",
      propertyStatus: "draft",
      location: "Los Angeles",
      street: "456 Elm St",
      city: "Los Angeles",
      state: "CA",
      zipCode: "90001",
      bedrooms: "4",
      bathrooms: "3",
      propertySize: 2000,
      lotSize: 6000,
      images: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      propertyID: "3",
      userID: "user3",
      dealType: "cash",
      propertyStatus: "draft",
      location: "Chicago",
      street: "789 Oak St",
      city: "Chicago",
      state: "IL",
      zipCode: "60601",
      bedrooms: "2",
      bathrooms: "1",
      propertySize: 1200,
      lotSize: 4000,
      images: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const {
    data: responseData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetMyPropertiesQuery({
    ownership: "shared",
  });

  console.log("responseData", responseData?.data);
  return (
    <>
      {view === "grid" ? (
        <Card className="w-full p-1">
          <CardContent className="flex flex-wrap gap-4 p-1 md:p-2">
            {responseData?.data?.map((p, index) => (
              <DefaultPropertyCard
                owner={p.owner}
                property={p.property}
                key={index}
              />
            ))}
          </CardContent>
        </Card>
      ) : (
        <div className="bg-card text-card-foreground">
          <PropertyTableView properties={responseData?.data} />
        </div>
      )}
    </>
  );
}
