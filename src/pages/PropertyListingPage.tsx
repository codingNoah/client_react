import { PropertyListingModalProvider } from "@/modules/property-listing/context/PropertyModalContext";
import { PropertyListing } from "@/modules/property-listing/PropertyListing";
import { useParams } from "react-router";

export default function PropertyListingPage() {
  const { propertyId } = useParams<{ propertyId: string }>();
  if (!propertyId) {
    return <div className="error">Property ID is required</div>;
  }
  return (
    <PropertyListingModalProvider>
      <PropertyListing propertyId={propertyId} />
    </PropertyListingModalProvider>
  );
}
