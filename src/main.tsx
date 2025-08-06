import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import "./index.css";
import { router } from "@/routes/routes.ts";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarProvider as AppSidebarProvider } from "@/context/SidebarContext";
import { WebSocketProvider } from "@/context/WebSocketProvider";
import { SidebarProvider as UISidebarProvider } from "@/components/ui/sidebar";

import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { PropertyViewProvider } from "@/modules/properties-view/context/PropertyViewContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        <UISidebarProvider>
          <AppSidebarProvider>
            <PropertyViewProvider>
              <WebSocketProvider>
                <Toaster richColors />
                <RouterProvider router={router} />
              </WebSocketProvider>
            </PropertyViewProvider>
          </AppSidebarProvider>
        </UISidebarProvider>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
