import { createBrowserRouter } from "react-router";
import SideImageLayout from "./layouts/auth/SideImageLayout";
import LoginPage from "@/pages/auth/LoginPage";
import { SignUpPage } from "@/pages/auth/SignUpPage";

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
            
         }
       ]
    },
]);

 
