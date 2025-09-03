
import ReportSlide  from "@/modules/reports-slide/ReportSlide";
import { PropertyDataProvider } from '@/modules/property-listing/context/PropertyDataContext';
import { useSearchParams } from "react-router";

export default function ReportsSlidePage() {
    const [params] = useSearchParams();
    const propertyId = params.get('propertyId')

    return (
        <PropertyDataProvider propertyId={propertyId || ''}>
            <ReportSlide />
        </PropertyDataProvider>
    )
}