import UserTables from "./components/NetworkUserTables";
import { useGetMyConnectionsQuery } from "@/redux/api/user/userApi";
import NetworkHeader from "./components/NetworkHeader";

export default function Network() {
  const { data: connections, isLoading: isLoadingConnections } =
    useGetMyConnectionsQuery();

  return (
    <div className="flex h-[calc(100dvh-5.2rem)] flex-col gap-4 overflow-y-auto lg:h-[calc(100dvh-7rem)]">
      <NetworkHeader />

      {isLoadingConnections ? (
        <div className="flex h-full items-center justify-center">
          Loading connections...
        </div>
      ) : connections?.error || !connections?.data ? (
        <div className="flex h-full items-center justify-center">
          Error loading connections
        </div>
      ) : (
        <UserTables users={connections?.data} />
      )}
    </div>
  );
}
