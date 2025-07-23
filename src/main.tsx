import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import "./index.css";
import { router } from "@/routes/routes.ts";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarProvider as AppSidebarProvider } from "@/context/SidebarContext";
import { SidebarProvider as UISidebarProvider } from "@/components/ui/sidebar";

import { Provider } from "react-redux";
import { store } from "@/redux/store";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        <UISidebarProvider>
          <AppSidebarProvider>
            <Toaster richColors />
            <RouterProvider router={router} />
          </AppSidebarProvider>
        </UISidebarProvider>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
