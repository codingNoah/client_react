import { MapPin } from "lucide-react";
import { usePropertyData } from "../context/usePropertyData";

export default function PropertyLocation() {
  const { data } = usePropertyData();
  return (
    <div className="flex items-center gap-2">
      <MapPin className="h-6 w-6 text-red-600" />
      <span className="text-primary text-sm font-semibold">
        {data?.location ?? ""}
      </span>
    </div>
  );
}
