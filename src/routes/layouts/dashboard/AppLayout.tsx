import { useAuth } from '@/hooks/useAuth'
import { Sidebar } from '@/modules/AppNav/SideBar'
import TopNavBar from '@/modules/AppNav/TopNavBar'
import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { useNavigate } from 'react-router'
import { MessagePopup } from '@/modules/messaging/components/MessagePopup';
import { useSelector, useDispatch } from 'react-redux';
import { closeMessagePopup } from '@/redux/api/messaging/messagingSlice';
import type { RootState } from '@/redux/store';

function AppLayout() {
    const { isLoggedIn } = useAuth();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const isMessagePopupOpen = useSelector((state: RootState) => state.messaging.isMessagePopupOpen);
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
                <div className="py-4 pl-4 rounded-2xl">
                    <Sidebar />
                </div>
                <div className="flex-1 bg-background rounded-lg grow overflow-y-auto mr-4 mt-4">
                    <Outlet />
                </div>
            </div>
            {isMessagePopupOpen && (
                <MessagePopup onClose={() => dispatch(closeMessagePopup())} />
            )}
        </div>
    )
}

export { AppLayout }