import RegionMultiSelectInput from "@/components/shared/RegionMultiSelectInput";
import UserConnection from "@/components/shared/UserConnection";
import { Card } from "@/components/ui/card";
import { useBuyboxSheet } from "@/modules/buybox/context/BuyboxSheetContext";
import UserSearchEngineDemo from "@/tst_compnents/UserSearchEngineDemo";
import { useState } from "react";
import type { RegionSelection } from "@/hooks/useRegionAutocomplete";
// import { useGetCrmConnectionStatusQuery } from "@/redux/api/user/userApi";

export function TestPage() {
  const { openBuybox } = useBuyboxSheet();
  const [regions, setRegions] = useState<RegionSelection[]>([]);
  const [cityOnlyRegions, setCityOnlyRegions] = useState<RegionSelection[]>([]);

  // Call CRM connection status API when dashboard loads
  // const { data: crmStatus, isLoading, error } = useGetCrmConnectionStatusQuery({});

  return (
    <div className="h-full w-full space-y-6 overflow-y-auto p-4">
      <Card className="bg-card p-4">Dashboard</Card>
      <button
        className="bg-primary text-primary-foreground mr-2 rounded px-3 py-1"
        onClick={() => {
          openBuybox({ mode: "NEW_BUYER", isForSelf: false });
        }}
      >
        Open Buybox (New Buyer)
      </button>
      <button
        className="bg-secondary text-secondary-foreground mr-2 rounded px-3 py-1"
        onClick={() => {
          openBuybox({
            mode: "ADD_TO_EXISTING",

            isForSelf: false,
            existingBuyer: { id: "buyer-123", name: "Jane Doe" },
          });
        }}
      >
        Add to Existing Buyer (Jane Doe)
      </button>
      <button
        className="bg-accent text-accent-foreground rounded px-3 py-1"
        onClick={() => {
          openBuybox({
            mode: "EDIT",
            isForSelf: false,
            existingBuyer: { id: "buyer-456", name: "John Smith" },
            preloadBuybox: {
              locationSection: {
                locations: ["Dallas, TX", "Maricopa County, AZ"],
              },
              buyboxSection: { dealType: "creative" },
            },
          });
        }}
      >
        Edit Existing Buyer (John Smith)
      </button>
      <UserConnection
        targetUserId="519b4590-60d1-70a4-ef17-fbed948edc67"
        variant="icon"
      />

      <Card className="bg-card space-y-4 p-4">
        <h3 className="text-lg font-semibold">
          RegionMultiSelectInput Examples
        </h3>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Multi-select (City, County, Zip)
          </label>
          <RegionMultiSelectInput
            value={regions}
            onChange={setRegions}
            placeholder="Search cities, counties, or zips"
            showInlineChips={true}
            showChipsAbove={true}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            City-only selection
          </label>
          <RegionMultiSelectInput
            value={cityOnlyRegions}
            onChange={setCityOnlyRegions}
            allowedKinds={["city"]}
            placeholder="Search cities only"
            showInlineChips={true}
            showChipsAbove={false}
            multi={false}
          />
        </div>
      </Card>

      <UserSearchEngineDemo />
    </div>
  );
}
