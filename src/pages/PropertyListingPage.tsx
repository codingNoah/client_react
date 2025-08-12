import { PropertyListingModalProvider } from "@/modules/property-listing/context/PropertyModalContext";
import { PropertyListing } from "@/modules/property-listing/PropertyListing";

export default function PropertyListingPage() {
  return (
    <PropertyListingModalProvider>
      <PropertyListing />
    </PropertyListingModalProvider>
  );
}
