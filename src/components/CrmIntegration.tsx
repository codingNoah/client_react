import React, { useState, useEffect } from "react";
import { useAppSelector } from "@/redux/hook";
import { selectCurrentUser } from "@/redux/api/auth/userSlice";
import { useGetUserCoreQuery } from "@/redux/api/user/userApi";
import rei from "../assets/rei_logo.svg";
import crm from "../assets/crm.png";
import flowImage from "../assets/flow.png";

const CrmIntegration: React.FC = () => {
  const user = useAppSelector(selectCurrentUser);
  const { data: userCore } = useGetUserCoreQuery();
  const userId = user?.id || userCore?.data?.id;

  useEffect(() => {
    console.log('User ID:', userId);
  }, [userId]);


  const handleConnectCRM = () => {
    window.location.href = `${import.meta.env.VITE_INTEGRATION_API_BASE_URL}/crm/connect`;
  };

  return (
    <div className="h-[calc(100dvh-5.2rem)] lg:h-[calc(100dvh-7rem)] relative overflow-hidden bg-white">
      {/* Main container */}
      <div className="flex flex-col items-center px-6 pt-8">
        
        {/* Heading */}
        <h1 className="text-5xl md:text-6xl font-bold text-center text-[#3A3D5A] leading-snug">
          <div className="flex items-center justify-center gap-4">
            <span>Connect</span>
            <img src={rei} alt="Rei logo" className="h-16 md:h-30 w-auto object-contain" />
            <span>with</span>
            <img src={crm} alt="CRM logo" className="h-20 md:h-30 w-auto object-contain" />
          </div>
          <span className="block mt-2">for Unified Deals</span>
        </h1>

        {/* Subheading */}
        <p className="text-lg md:text-xl text-[#3A3D5A] max-w-2xl mx-auto mt-4 text-center">
          Streamline your property management and customer relationships
          with our powerful integration
        </p>

        {/* Button */}
<button
  onClick={handleConnectCRM}
  className="mt-6 px-6 py-2 bg-[#0066FF] cursor-pointer text-white text-xl font-semibold rounded-xl shadow-md hover:bg-[#0028FF] transition"
>
  Connect your CRM
</button>


        {/* Integration flow */}
        <div className="relative flex items-center justify-center w-full max-w-7xl mt-12">
          <img
            src={flowImage}
            alt="Integration Flow"
            className="w-full rounded-xl shadow-lg  hover:opacity-90 transition-opacity"
          />
        </div>

        
      </div>
    </div>
  );
};

export default CrmIntegration;
