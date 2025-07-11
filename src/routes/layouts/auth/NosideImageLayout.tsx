import { Outlet } from 'react-router';
import HomedispoLogog from "@/assets/images/home_despo.svg"

// A high-quality dummy image URL that looks similar to your example.
// You can replace this with your own image.

const NoSideImageLayout = () => {
    return (
        <div className="min-h-screen w-full flex bg-main-surface">
            <div
                className="hidden lg:flex items-center m-2 md:m-4 rounded-2xl absolute top-10 left-10">
                
                <img src={HomedispoLogog} alt="Logo" className='' />
            </div>

            {/* ===== Right Side (Content Area for Form) ===== */}
            <div className="flex min-h-screen w-full items-center justify-center p-4">
                {/* Outlet will render the child route component here (e.g., your Login form) */}
                <Outlet />
            </div>
        </div>
    );
};

export default NoSideImageLayout;