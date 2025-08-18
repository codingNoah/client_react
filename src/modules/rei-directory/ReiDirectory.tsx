import ReiHeader from "@/modules/rei-directory/components/ReiHeader";
import UserTables from "@/modules/rei-directory/components/UserTables";

export function ReiDirectory() {
  return (
    <div className="flex h-[calc(100dvh-5.2rem)] flex-col gap-4 overflow-y-auto lg:h-[calc(100dvh-7rem)]">
      <ReiHeader />
      <UserTables />
    </div>
  );
}
