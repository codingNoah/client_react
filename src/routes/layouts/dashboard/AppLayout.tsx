import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/modules/AppNav/SideBar";
import TopNavBar from "@/modules/AppNav/TopNavBar";
import { useEffect } from "react";
import { Outlet } from "react-router";
import { useNavigate } from "react-router";
import MessagingOverlay from "@/modules/messaging/components/MessagingOverlay";
import MinimizedChatsBar from "@/modules/messaging/components/MinimizedChatsBar";

function AppLayout() {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      navigate("/login");
    }
  }, [isLoggedIn, navigate]);
  // If the user is not logged in, redirect to the login page
  return (
    <div className="bg-background flex h-screen w-full flex-col">
      <TopNavBar />
      <div className="flex flex-1 md:gap-4">
        <div className="rounded-2xl py-1 pl-1 md:py-4 md:pl-4">
          <Sidebar />
        </div>
        <div className="bg-background mt-4 mr-1 h-[calc(100vh-7rem)] flex-1 grow overflow-y-auto rounded-lg md:mr-4">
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
