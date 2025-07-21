import { useAuth } from '@/hooks/useAuth'
import { Sidebar } from '@/modules/AppNav/SideBar'
import TopNavBar from '@/modules/AppNav/TopNavBar'
import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { useNavigate } from 'react-router'
import type { RootState } from '@/redux/store';
import MessagingOverlay from '@/modules/messaging/components/MessagingOverlay';
import MinimizedChatsBar from '@/modules/messaging/components/MinimizedChatsBar';

function AppLayout() {
    const { isLoggedIn } = useAuth();
    const navigate = useNavigate();
    // Redirect to login if not authenticated
    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login');
        }
    }, [isLoggedIn, navigate]);
    // If the user is not logged in, redirect to the login page
    return (
        <div className="flex flex-col h-screen bg-background w-full ">
            <TopNavBar />
            <div className="flex md:gap-4 flex-1 ">
                <div className="py-1 pl-1 md:py-4 md:pl-4 rounded-2xl">
                    <Sidebar />
                </div>
                <div className="flex-1 bg-background rounded-lg grow overflow-y-auto mr-1  md:mr-4 mt-4">
                    <Outlet />
                </div>
            </div>
            {/* Messaging overlay for chat windows and mobile chat modal */}
            <MessagingOverlay />
            <MinimizedChatsBar />
        </div>
    )
}

export { AppLayout }