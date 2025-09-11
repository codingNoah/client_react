import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PropertyComps from "./components/PropertyComps";
import { Notes } from "@/modules/property-listing/components/Notes";
import { DemographicDashboard } from "./components/demographic";
import { usePropertyData } from "@/modules/property-listing/context/usePropertyData";

import { PropertyListingSkeleton } from "./components/propListingSkalaton";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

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

  console.log("propertyDataValue", propertyDataValue);

  useEffect(() => {
    getPreviews();
  }, [getPreviews, propertyDataValue]);

  const propertyDetailRef = useRef<PropertyDetailHandle | null>(null);

  // Sticky header & section tracking
  const headerRef = useRef<HTMLDivElement | null>(null);
  const sectionsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const scrollContainerRef = useRef<Window | HTMLElement | null>(null);

  const tabs = useMemo(
    () => [
      {
        value: "comparables",
        label: "Comparables",
        icon: <Home className="h-4 w-4" />,
      },
      {
        value: "underwriting",
        label: "Underwriting",
        icon: <Calculator className="h-4 w-4" />,
      },
      {
        value: "demographics",
        label: "Demographics",
        icon: <BarChart2 className="h-4 w-4" />,
      },
      {
        value: "crm",
        label: "CRM",
        icon: <Network className="h-4 w-4" />,
      },
    ],
    [],
  );

  const [activeTab, setActiveTab] = useState<string>(tabs[0].value);

  const scrollToSection = useCallback((value: string) => {
    const el = sectionsRef.current[value];
    if (!el) return;

    // Use built-in scrolling to nearest scrollable container
    try {
      el.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });
    } catch {
      // Fallback to window if scrollIntoView behavior unsupported
      const rect = el.getBoundingClientRect();
      const currentScroll =
        window.scrollY || document.documentElement.scrollTop;
      const viewportCenter = window.innerHeight / 2;
      const target =
        currentScroll + rect.top + rect.height / 2 - viewportCenter;
      window.scrollTo({ top: Math.max(target, 0), behavior: "smooth" });
    }
    setActiveTab(value);
  }, []);

  useEffect(() => {
    // Determine the scroll container (window or nearest scrollable ancestor)
    const getScrollParent = (el: Element | null): HTMLElement | null => {
      let node: HTMLElement | null = el as HTMLElement | null;
      while (node && node.parentElement) {
        node = node.parentElement;
        const style = node ? window.getComputedStyle(node) : null;
        if (!style) continue;
        const overflowY = style.overflowY;
        const isScrollable =
          (overflowY === "auto" || overflowY === "scroll") &&
          node.scrollHeight > node.clientHeight;
        if (isScrollable) return node;
      }
      return null;
    };

    const anySection =
      sectionsRef.current[Object.keys(sectionsRef.current)[0] ?? ""];
    const container =
      getScrollParent(headerRef.current || anySection) ?? window;
    scrollContainerRef.current = container;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const containerEl = scrollContainerRef.current;
        let centerRefY: number;
        if (containerEl && containerEl !== window) {
          const cr = (containerEl as HTMLElement).getBoundingClientRect();
          centerRefY = cr.top + cr.height / 2;
        } else {
          centerRefY = window.innerHeight / 2;
        }
        let best: { key: string; dist: number } | null = null;
        for (const key of tabs) {
          const el = sectionsRef.current[key.value];
          if (!el) continue;
          const r = el.getBoundingClientRect();
          const center = r.top + r.height / 2;
          const dist = Math.abs(center - centerRefY);
          if (!best || dist < best.dist) best = { key: key.value, dist };
        }
        if (best && best.key !== activeTab) setActiveTab(best.key);
        ticking = false;
      });
    };

    if (container === window) {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    } else {
      (container as HTMLElement).addEventListener("scroll", onScroll, {
        passive: true,
      } as any);
      window.addEventListener("resize", onScroll);
    }
    // Initial compute
    onScroll();
    return () => {
      if (container === window) {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      } else {
        (container as HTMLElement).removeEventListener(
          "scroll",
          onScroll as any,
        );
        window.removeEventListener("resize", onScroll);
      }
    };
  }, [activeTab, tabs]);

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

          <div className="property-action-buttons hidden w-full items-center justify-end lg:flex">
            <div className="flex flex-wrap items-center justify-end gap-2">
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
            <PropertyDetail ref={propertyDetailRef} />
          </div>
        </div>
      </Card>

      <div className="underwriting-bottom-section">
        <Card className="p-4">
          <div className="flex w-full flex-col">
            {/* Sticky Header Nav */}
            <div
              ref={headerRef}
              className="dark:bg-background/80 sticky top-0 z-20 -mx-4 -mt-4 mb-4 border-b border-[hsl(218_26%_92%)] bg-white/80 px-4 py-3 backdrop-blur dark:border-white/40"
            >
              <Tabs
                value={activeTab}
                onValueChange={scrollToSection}
                className="w-full p-0"
              >
                <TabsList className="flex w-full justify-start gap-6 border-0 !bg-transparent p-0">
                  {tabs.map((tab) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToSection(tab.value);
                      }}
                      className="text-muted-foreground !hover:bg-transparent data-[state=active]:border-primary data-[state=active]:text-primary flex max-w-fit items-center gap-2 rounded-none border-0 border-b-2 border-transparent !bg-transparent px-0 pb-2 !shadow-none hover:bg-none focus-visible:!bg-transparent focus-visible:ring-0 data-[state=active]:!bg-none dark:!bg-transparent dark:hover:!bg-transparent dark:active:!bg-transparent dark:data-[state=active]:border-white dark:data-[state=active]:!bg-transparent dark:data-[state=active]:text-white"
                    >
                      {tab.icon}
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </div>

            {/* Sections stacked vertically */}
            <div className="flex min-h-[50dvh] w-full flex-col gap-6">
              <div
                id="section-comparables"
                ref={(el) => {
                  sectionsRef.current["comparables"] = el;
                }}
                className="scroll-mt-24"
              >
                <PropertyComps />
              </div>
              <div
                id="section-underwriting"
                ref={(el) => {
                  sectionsRef.current["underwriting"] = el;
                }}
                className="scroll-mt-24"
              >
                <>Underwriting Content</>
              </div>
              <div
                id="section-demographics"
                ref={(el) => {
                  sectionsRef.current["demographics"] = el;
                }}
                className="scroll-mt-24"
              >
                <DemographicDashboard />
              </div>
              <div
                id="section-crm"
                ref={(el) => {
                  sectionsRef.current["crm"] = el;
                }}
                className="scroll-mt-24"
              >
                <>CRM Content</>
              </div>
            </div>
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
      />
    </div>
  );
}
