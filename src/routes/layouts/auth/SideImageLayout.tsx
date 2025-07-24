import { Outlet } from "react-router";
import AuthBanner from "@/assets/auth_banner.png";
import HomedispoBanner from "@/assets/homedispo_banner.png";

// A high-quality dummy image URL that looks similar to your example.
// You can replace this with your own image.
const DUMMY_IMAGE_URL = AuthBanner;

const SideImageLayout = () => {
  return (
    <div className="bg-main-surface flex min-h-screen w-full">
      {/* ===== Left Side (Decorative Panel) ===== */}
      {/* This panel is hidden on mobile/tablet (below 1024px) and appears on larger screens. */}
      <div
        className="relative m-2 hidden items-center rounded-2xl bg-cover bg-center md:m-4 lg:flex lg:w-5/12 xl:w-[40%]"
        style={{ backgroundImage: `url(${DUMMY_IMAGE_URL})` }}
      >
        {/* Added a semi-transparent overlay to ensure text is always readable over the background image */}

        {/* Flex container for vertical content alignment */}
        <div className="relative z-10 flex h-full flex-col justify-around p-6 text-white md:p-8 xl:p-12 dark:text-black">
          {/* --- Text Content --- */}
          <div className="flex flex-col gap-y-2">
            {/* Text sizes now scale up with screen size */}
            <h1 className="text-3xl leading-tight font-bold md:text-4xl xl:text-5xl">
              Welcome Back!
            </h1>
            <p className="text-3xl leading-tight font-bold md:text-4xl xl:text-5xl">
              Please Log in to your{" "}
              <span className="text-nowrap">ReiSearch</span> account
            </p>
            <p className="mt-2 text-base text-blue-200 xl:text-lg">
              Enter your credentials to access your account
            </p>
          </div>

          {/* --- Image Content --- */}
          {/* Using max-width to prevent the image from becoming overly large */}
          <img
            src={HomedispoBanner}
            alt="Homedispo Banner"
            className="w-full max-w-xs md:max-w-lg lg:max-w-2xl xl:max-w-3xl"
          />
        </div>
      </div>

      {/* ===== Right Side (Content Area for Form) ===== */}
      {/* This panel takes full width on mobile and its share on larger screens */}
      <div className="flex w-full items-center justify-center p-4 sm:p-8 lg:w-7/12 lg:p-12 xl:w-[60%]">
        {/* We wrap Outlet in a div to control the max-width of the form */}
        <div className="w-full max-w-md">
          {/* Outlet will render the child route component here (e.g., your Login form) */}
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default SideImageLayout;
