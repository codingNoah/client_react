import { createBrowserRouter } from "react-router";
import SideImageLayout from "@/routes/layouts/auth/SideImageLayout";
import LoginPage from "@/pages/auth/LoginPage";
import { SignUpPage } from "@/pages/auth/SignUpPage";
import Email2FAOtpPage from "@/pages/auth/Email2FAOtpPage";
import NoSideImageLayout from "@/routes/layouts/auth/NosideImageLayout";
import {PasswordForgetPage} from "@/pages/auth/PasswordForgetPage";
import { PasswordResetPage } from "@/pages/auth/PasswordResetPage";

export const router = createBrowserRouter([
    {  
      
       Component: SideImageLayout,
       children:[
         {
            index: true,
            path: '/login',
            Component: LoginPage
         },
         {
            path:'/signup',
            Component: SignUpPage  
         },
       ]
    },
   {
      Component: NoSideImageLayout,
      children:[
         {
            path: '/email-2fa-otp',
            Component: Email2FAOtpPage

         },
         {
            path: "forgot-password",
            Component: PasswordForgetPage
         },
         {
            path: "reset-password",
            Component: PasswordResetPage
         }
      ]

   }
]);

 
