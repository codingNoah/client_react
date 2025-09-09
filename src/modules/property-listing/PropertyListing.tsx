import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useMediaQuery } from "@/hooks/useMediaQuery";

import {
  BarChart2,
  Calculator,
  FileScan,
  FileText,
  Handshake,
  Home,
  MapPin,
  Network,
  Presentation,
  Route,
} from "lucide-react";

import DocView from "@/assets/images/doc_view.svg?react";
import ImageView from "@/assets/images/image_view.svg?react";
import {
  PropertyDetail,
  type PropertyDetailHandle,
} from "./components/PropertyDetail";
import { ModalHost } from "./components/ModalHost";
import { usePageModal } from "./context/PropertyModalContext";
import ImageGallery from "./components/ImageGallery";
import PropertyMemebers from "./components/PropertyMemebers";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PropertyComps from "./components/PropertyComps";
import { Notes } from "@/modules/property-listing/components/Notes";
import { DemographicDashboard } from "./components/demographic";
import { usePropertyData } from "@/modules/property-listing/context/usePropertyData";

import { PropertyListingSkeleton } from "./components/propListingSkalaton";
import ExpandableTabs, {
  type ExpandableTab,
} from "@/components/shared/ExpandableTabs";

import { useEffect, useRef, useState, useCallback } from "react";
import { LoadingButton } from "@/components/shared/LoadingButton";

import PublishPreviewModal from "./components/publish-preview/PublishPreviewModal";
import ImageGalleryDialog from "./components/ImageGalleryDialog";
import { useGetSharedPropertyUsersQuery } from "@/redux/api/property/propertyApi";

// removed unsupported `inspector/promises` import for browser compatibility
// Modals will be opened via ModalHost using context
export function PropertyListing({
  propertyId: _propertyId,
}: {
  propertyId: string;
}) {
  const { openModal: _openModal, pushModal } = usePageModal();
  const {
    data: propertyDataValue,
    isLoading: isLoadingPropertyData,
    getPreviews,

    imagePreviews,
  } = usePropertyData();

  const { data: sharedUsersData } = useGetSharedPropertyUsersQuery(
    _propertyId || "",
  );
  console.log("propertyDataValue", propertyDataValue);

  useEffect(() => {
    getPreviews();
  }, [getPreviews, propertyDataValue]);

  // Mobile detection for tabs
  const isMobile = useMediaQuery("(max-width: 767px)");
  const propertyDetailRef = useRef<PropertyDetailHandle | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const handleSave = useCallback(async () => {
    if (!propertyDetailRef.current) return;
    try {
      setIsSaving(true);
      await propertyDetailRef.current.submit();
    } finally {
      setIsSaving(false);
    }
  }, []);

  if (isLoadingPropertyData) return <PropertyListingSkeleton />;
  return (
    <div className="property-listing-page flex flex-col gap-4">
      <Card className="main-top-listing flex flex-col gap-4 border-none p-4 shadow-none lg:flex-row">
        <div className="gallery-left-side flex flex-[37%] flex-col gap-4">
          <div className="property-location w-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="h-6 w-6 text-red-600" />
                <span className="text-primary text-sm font-semibold">
                  {propertyDataValue?.location ?? ""}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon">
                  <DocView className="text-primary size-7" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => _openModal("image-gallery-update")}
                >
                  <ImageView className="text-primary size-7" />
                </Button>
              </div>
            </div>
          </div>
          <div
            className="property-gallery-detail"
            onClick={() => _openModal("image-gallery")}
          >
            <ImageGallery
              images={imagePreviews.map((img) => img.previewUrl || "")}
            />
          </div>
          <div className="shared-with-people">
            <PropertyMemebers
              onSettings={() =>
                _openModal("member-permission", { propertyId: _propertyId })
              }
              onAdd={() => pushModal("add-member", { propertyId: "abc123" })}
              sharedPropertyUsers={sharedUsersData?.data || []}
              propertyID={_propertyId}
            />
          </div>
          <div className="property-notes">
            <div className="flex h-73 w-full items-center justify-center overflow-hidden rounded-[1.25rem] bg-white">
              <Notes propertyID={_propertyId} />
            </div>
          </div>
        </div>

        <div className="property-detail-right-side flex flex-[63%] flex-col gap-4">
          {/* Publish Preview now opened via modal context */}

          <div className="property-action-buttons hidden items-center justify-between lg:flex">
            <LoadingButton
              isLoading={isSaving}
              type="button"
              onClick={handleSave}
              loadingText="Saving"
              disabled={!hasChanges}
            >
              {hasChanges ? "Save Changes" : "No Changes"}
            </LoadingButton>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="secondary"
                onClick={() =>
                  _openModal("deal-structure", { propertyId: "demo" })
                }
              >
                <Handshake className="mr-2 h-4 w-4" /> Deal Structure
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  _openModal("upload-documents", { propertyId: "demo" })
                }
              >
                <FileText className="mr-2 h-4 w-4" /> Documents
              </Button>
              <Button variant="secondary">
                <Route className="mr-2 h-4 w-4" /> Deal Tracker
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  _openModal("presentations", { propertyId: "demo" })
                }
              >
                <Presentation className="mr-2 h-4 w-4" /> Presentations
              </Button>
              <Button onClick={() => _openModal("publish-preview")}>
                Publish
              </Button>
            </div>
          </div>
          <div className="property-detail-data flex-1">
            <PropertyDetail
              ref={propertyDetailRef}
              onChangeDirty={(dirty) => setHasChanges(dirty)}
            />
          </div>
        </div>
      </Card>
      <div className="underwriting-bottom-section">
        <Card className="p-4">
          <div className="flex min-h-[50dvh] w-full items-start justify-center">
            {(() => {
              const tabs = [
                {
                  value: "comparables",
                  label: "Comparables",
                  icon: <Home className="h-4 w-4" />,
                  content: (
                    <>
                      <PropertyComps />
                    </>
                  ),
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
                  content: <DemographicDashboard />,
                },
                {
                  value: "crm",
                  label: "CRM",
                  icon: <Network className="h-4 w-4" />,
                  content: <>CRM Content</>,
                },
              ];

              // Convert tabs to ExpandableTab format for mobile
              const expandableTabs: ExpandableTab[] = [
                {
                  name: "Comparables",
                  value: "comparables",
                  icon: Home,
                  content: <PropertyComps />,
                },
                {
                  name: "Underwriting",
                  value: "underwriting",
                  icon: Calculator,
                  content: <>Underwriting Content</>,
                },
                {
                  name: "Demographics",
                  value: "demographics",
                  icon: BarChart2,
                  content: <DemographicDashboard />,
                },
                {
                  name: "CRM",
                  value: "crm",
                  icon: Network,
                  content: <>CRM Content</>,
                },
              ];

              // Use ExpandableTabs for mobile, regular Tabs for desktop
              if (isMobile) {
                return (
                  <ExpandableTabs
                    tabs={expandableTabs}
                    defaultValue={tabs[0].value}
                    className="h-full w-full"
                    maxWidth="w-full"
                  />
                );
              }

              return (
                <Tabs
                  defaultValue={tabs[0].value}
                  className="h-full w-full p-0"
                >
                  <TabsList className="flex w-full justify-start gap-6 border-0 border-b border-solid border-b-[hsl(218_26%_92%)] !bg-transparent p-0 dark:border-b-white">
                    {tabs.map((tab) => (
                      <TabsTrigger
                        key={tab.value}
                        value={tab.value}
                        className="text-muted-foreground !hover:bg-transparent data-[state=active]:border-primary data-[state=active]:text-primary flex max-w-fit items-center gap-2 rounded-none border-0 border-b-2 border-transparent !bg-transparent px-0 pb-2 !shadow-none hover:bg-none focus-visible:!bg-transparent focus-visible:ring-0 data-[state=active]:!bg-none dark:!bg-transparent dark:hover:!bg-transparent dark:active:!bg-transparent dark:data-[state=active]:border-white dark:data-[state=active]:!bg-transparent dark:data-[state=active]:text-white"
                      >
                        {tab.icon}
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {tabs.map((tab) => (
                    <TabsContent
                      key={tab.value}
                      value={tab.value}
                      className="-mx-4 -my-3 h-full"
                    >
                      {tab.content}
                    </TabsContent>
                  ))}
                </Tabs>
              );
            })()}
          </div>
        </Card>
      </div>
      {/* Mobile / Tablet Bottom Action Bar */}
      <div className="bg-background/95 supports-[backdrop-filter]:bg-background/60 fixed right-0 bottom-0 left-0 z-50 border-t backdrop-blur lg:hidden">
        <div className="grid h-13 w-full grid-cols-4">
          <Button
            variant="ghost"
            className="flex h-full flex-col items-center justify-center gap-1 rounded-none text-xs font-medium"
            onClick={() => _openModal("deal-structure", { propertyId: "demo" })}
          >
            <Handshake className="h-5 w-5" />
            Deal Struc
          </Button>
          <Button
            variant="ghost"
            className="flex h-full flex-col items-center justify-center gap-1 rounded-none text-xs font-medium"
            onClick={() =>
              _openModal("upload-documents", { propertyId: "demo" })
            }
          >
            <FileText className="h-5 w-5" />
            Docs
          </Button>
          <Button
            variant="ghost"
            className="flex h-full flex-col items-center justify-center gap-1 rounded-none text-xs font-medium"
            onClick={() => _openModal("presentations", { propertyId: "demo" })}
          >
            <Presentation className="size-5" />
            Presentations
          </Button>
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90 flex h-full flex-col items-center justify-center gap-1 rounded-none text-xs font-medium"
            onClick={() => console.log("Publish")}
          >
            <FileScan className="h-5 w-5" />
            Publish
          </Button>
          {/* <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex h-full flex-col items-center justify-center gap-1 rounded-none text-xs font-medium"
              >
                <MoreVertical className="h-5 w-5" />
                More
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" className="mb-2">
              <DropdownMenuItem onClick={() => console.log("Deal Tracker")}>
                <Route className="mr-2 h-4 w-4" /> Deal Tracker
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => console.log("Presentations")}>
                <Presentation className="mr-2 h-4 w-4" /> Presentations
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu> */}
        </div>
      </div>

      <ModalHost
        propertyID={_propertyId}
        ownerID={propertyDataValue?.userID || ""}
        sharedPropertyUsers={sharedUsersData?.data || []}
      />
    </div>
  );
}
