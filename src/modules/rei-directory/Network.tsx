import ReiHeader from "./components/ReiHeader";
import UserTables from "./components/UserTables";

export default function Network() {
  return (
    <div className="flex h-[calc(100vh-7rem)] flex-col gap-4 overflow-y-auto">
      <ReiHeader />
      <UserTables isNetwork />
    </div>
  );
}
