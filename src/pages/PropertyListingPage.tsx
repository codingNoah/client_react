import { PropertyListingModalProvider } from "@/modules/property-listing/context/PropertyModalContext";
import { PropertyListing } from "@/modules/property-listing/PropertyListing";
import { PropertyDataProvider } from "@/modules/property-listing/context/PropertyDataContext";
import { useParams } from "react-router";
import { PropertyDocumentsProvider } from "@/modules/property-listing/context/PropertyDocumentsContext";
import { PropertyDealStructureProvider } from "@/modules/property-listing/context/PropertyDealStructureContext";

export default function PropertyListingPage() {
  const { propertyId } = useParams<{ propertyId: string }>();
  if (!propertyId) {
    return <div className="error">Property ID is required</div>;
  }

  return (
    <PropertyDataProvider propertyId={propertyId}>
      <PropertyDocumentsProvider propertyId={propertyId}>
        <PropertyListingModalProvider>
          <PropertyDealStructureProvider propertyId={propertyId}>
            <PropertyListing propertyId={propertyId} />
          </PropertyDealStructureProvider>
        </PropertyListingModalProvider>
      </PropertyDocumentsProvider>
    </PropertyDataProvider>
  );
}
