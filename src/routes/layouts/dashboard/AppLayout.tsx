import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/modules/AppNav/SideBar";
import TopNavBar from "@/modules/AppNav/TopNavBar";
import { useEffect } from "react";
import { Outlet } from "react-router";
import { useNavigate } from "react-router";
import MessagingOverlay from "@/modules/messaging/components/MessagingOverlay";
import MinimizedChatsBar from "@/modules/messaging/components/MinimizedChatsBar";

import { useGetUserCoreQuery, useGetCrmConnectionStatusQuery } from "@/redux/api/user/userApi";
import { setUser } from "@/redux/api/auth/userSlice";
import { useAppDispatch } from "@/redux/hook";
import { Loader2Icon } from "lucide-react";

function AppLayout() {
  const { isLoggedIn } = useAuth();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
    }
  }, [isLoggedIn, navigate]);

  const {
    data: userCore,
    isLoading: isLoadingUserCore,
    isFetching: isFetchingUserCore,
  } = useGetUserCoreQuery();
  
  // Call CRM connection status API when user is authenticated
  useGetCrmConnectionStatusQuery({});
  
  useEffect(() => {
    console.log("User core data fetched:", userCore);
    console.log("setting user in useEffect");
    if (userCore?.data) {
      dispatch(setUser(userCore.data));
    }
  }, [userCore]);

  if (isLoadingUserCore) {
    return (
      <div className="flex h-dvh w-full items-center justify-center">
        <div className="text-lg">Loading user</div>
      </div>
    );
  }

  console.log("User data loaded:", userCore?.data);

  // If the user is not logged in, redirect to the login page
  return (
    <div className="bg-background flex h-dvh w-full flex-col">
      {isFetchingUserCore && (
        <div className="slide-in-from-top absolute top-6 left-1/2 z-510">
          {/* spinner on the top center of the screen to show syncing */}
          <Loader2Icon className="text-primary size-10 animate-spin" />
        </div>
      )}
      <TopNavBar />
      <div className="flex flex-1 md:gap-4">
        <div className="rounded-2xl py-1 pl-1 md:py-4 md:pl-4">
          <Sidebar />
        </div>
        <div className="bg-background mt-4 mr-1 h-[calc(100dvh-5.2rem)] flex-1 grow overflow-y-auto rounded-lg md:mr-4 lg:h-[calc(100dvh-7rem)]">
          <Outlet />
        </div>
      </div>
      {/* Messaging overlay for chat windows and mobile chat modal */}
      <MessagingOverlay />
      <MinimizedChatsBar />
      
      
    </div>
  );
}

export { AppLayout };
