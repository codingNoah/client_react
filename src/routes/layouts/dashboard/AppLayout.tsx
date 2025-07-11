import { Sidebar } from '@/modules/AppNav/SideBar'
import TopNavBar from '@/modules/AppNav/TopNavBar'
import { Outlet } from 'react-router'

function AppLayout() {
  return (
      <div className="flex flex-col h-screen bg-background w-full ">
          <TopNavBar/>
            <div className="flex md:gap-4 flex-1 ">
                <div className="py-4 pl-4 rounded-2xl">
                  <Sidebar />
                </div>
                <div className="flex-1 bg-background rounded-lg grow overflow-y-auto mr-4 mt-4">
                    <Outlet />
                </div>
            </div>
        </div>
    )
}

export { AppLayout}