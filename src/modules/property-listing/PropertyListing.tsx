import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  BarChart2,
  Calculator,
  FileScan,
  FileText,
  FrameIcon,
  Handshake,
  Home,
  HouseIcon,
  MapPin,
  MapPinHouseIcon,
  Network,
  Presentation,
  Route,
} from "lucide-react";
import { PropertyDetail } from "./components/PropertyDetail";
import { ModalHost } from "./components/ModalHost";
import { usePageModal } from "./context/PropertyModalContext";
import ImageGallery from "./components/ImageGallery";
import PropertyMemebers from "./components/PropertyMemebers";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PropertyComps from "./components/PropertyComps";
// removed unsupported `inspector/promises` import for browser compatibility
export function PropertyListing() {
  const { openModal: _openModal } = usePageModal();
  return (
    <div className="property-listing-page flex flex-col gap-4">
      <Card className="main-top-listing flex flex-row gap-4 border-none p-4 shadow-none">
        <div className="gallery-left-side flex flex-[37%] flex-col gap-4">
          <div className="property-location w-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-6 w-6 text-red-600" />
                <span className="text-primary text-sm font-semibold">
                  123 Main st. Springfield IL 54186
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon">
                  <FileScan className="text-primary h-6 w-6" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => _openModal("image-gallery")}
                >
                  <FrameIcon className="text-primary h-6 w-6" />
                </Button>
              </div>
            </div>
          </div>
          <div className="property-gallery-detail">
            <ImageGallery
              images={[
                "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=1600&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1460317442991-0ec209397118?q=80&w=1600&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1501183638710-841dd1904471?q=80&w=1600&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=1600&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=1600&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1460317442991-0ec209397118?q=80&w=1600&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1505839673365-e3971f8d9184?q=80&w=1600&auto=format&fit=crop",
                "https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1600&auto=format&fit=crop",
              ]}
              badgeIcons={[
                {
                  icon: <MapPinHouseIcon />,
                  name: "Google Maps",
                  url: "https://www.google.com/maps/place/123+Main+St,+Springfield,+IL+54186",
                },
                {
                  icon: <HouseIcon className="text-primary" />,
                  name: "Red Fine",
                  url: "https://www.google.com/maps/place/123+Main+St,+Springfield,+IL+54186",
                },
              ]}
            />
          </div>
          <div className="shared-with-people">
            <PropertyMemebers />
          </div>
          <div className="property-notes">
            <div className="flex h-80 w-full items-center justify-center bg-gray-200">
              Property Notes Placeholder
            </div>
          </div>
        </div>
        <div className="property-detail-right-side flex flex-[63%] flex-col gap-4">
          <div className="property-action-buttons flex items-center justify-between">
            <span className="text-muted-foreground text-sm">
              Saved 2 Minutes Ago
            </span>
            <div className="flex items-center gap-2">
              <Button variant="secondary">
                <Handshake className="mr-2 h-4 w-4" /> Deal Structure
              </Button>
              <Button variant="secondary">
                <FileText className="mr-2 h-4 w-4" /> Documents
              </Button>
              <Button variant="secondary">
                <Route className="mr-2 h-4 w-4" /> Deal Tracker
              </Button>
              <Button variant="secondary">
                <Presentation className="mr-2 h-4 w-4" /> Presentations
              </Button>
              <Button>Publish</Button>
            </div>
          </div>
          <div className="property-detail-data flex-1">
            <PropertyDetail />
          </div>
        </div>
      </Card>
      <div className="underwriting-bottom-section">
        <Card className="p-4">
          <div className="flex h-[90vh] w-full items-start justify-center">
            {(() => {
              const tabs = [
                {
                  value: "comparables",
                  label: "Comparables",
                  icon: <Home className="h-4 w-4" />,
                  content: <>
                    <PropertyComps />
                  </>,
                },
                {
                  value: "underwriting",
                  label: "Underwriting",
                  icon: <Calculator className="h-4 w-4" />,
                  content: <>Underwriting Content</>,
                },
                {
                  value: "demographics",
                  label: "Demographics",
                  icon: <BarChart2 className="h-4 w-4" />,
                  content: <>Demographics Content</>,
                },
                {
                  value: "crm",
                  label: "CRM",
                  icon: <Network className="h-4 w-4" />,
                  content: <>CRM Content</>,
                },
              ];

              return (
                <Tabs defaultValue={tabs[0].value} className="w-full h-full">
                  <TabsList className="flex gap-6 bg-transparent p-0 w-full justify-start border-0 border-b border-solid border-b-[hsl(218_26%_92%)]">
                    {tabs.map((tab) => (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className="flex items-center gap-2 max-w-fit rounded-none bg-transparent px-0 pb-2 shadow-none hover:bg-transparent focus-visible:ring-0 border-0 border-b-2 border-transparent data-[state=active]:!shadow-none data-[state=active]:text-blue-600 data-[state=active]:bg-transparent data-[state=active]:border-blue-600"
                      >
                        {tab.icon}
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {tabs.map((tab) => (
                    <TabsContent key={tab.value} value={tab.value} className="h-full">
                      {tab.content}
                    </TabsContent>
                  ))}
                </Tabs>
              );
            })()}

          </div>
        </Card>
      </div>
      <ModalHost />
    </div>
  );
}
