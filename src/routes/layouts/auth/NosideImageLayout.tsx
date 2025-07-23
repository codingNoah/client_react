import { Outlet } from "react-router";
import HomedispoLogo from "@/assets/rei_logo.svg"; // Import your logo image

// A high-quality dummy image URL that looks similar to your example.
// You can replace this with your own image.

const NoSideImageLayout = () => {
  return (
    <div className="bg-main-surface flex min-h-screen w-full">
      <div className="absolute top-10 left-10 m-2 hidden items-center rounded-2xl md:m-4 lg:flex">
        <img src={HomedispoLogo} alt="Logo" className="" />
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
