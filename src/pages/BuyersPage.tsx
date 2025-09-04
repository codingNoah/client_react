import BuyersTable from "@/modules/buyers/components/BuyersTable";
import BuyersHeader from "@/modules/buyers/components/BuyersHeader";
import { useState } from "react";
import { useGetUserBuyersQuery } from "@/redux/api/buybox/buyboxAPI";

export default function BuyersPage() {
  const [dealType, setDealType] = useState<string>("cash");
  const [locationQuery, setLocationQuery] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const { data: buyers } = useGetUserBuyersQuery();
  console.log("buyers", buyers);
  return (
    <div className="space-y-4">
      <BuyersHeader
        dealType={dealType}
        onDealTypeChange={(v) => setDealType(v)}
        locationQuery={locationQuery}
        onLocationQueryChange={setLocationQuery}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onAddBuyer={() => {}}
      />
      <BuyersTable
        dealTypeFilter={dealType === "cash" ? "cash" : "creative"}
        searchLocation={locationQuery}
        viewMode={viewMode}
        buyers={buyers?.data ?? []}
      />
    </div>
  );
}
