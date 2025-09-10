import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import "./index.css";
import { router } from "@/routes/routes.ts";
import { Toaster } from "@/components/ui/sonner";
import { ToastProvider } from "@/components/ToastProvider";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarProvider as AppSidebarProvider } from "@/context/SidebarContext";
import { WebSocketProvider } from "@/context/WebSocketProvider";
import { SidebarProvider as UISidebarProvider } from "@/components/ui/sidebar";

import { Provider } from "react-redux";
import { store } from "@/redux/store";
import { PropertyViewProvider } from "@/modules/properties-view/context/PropertyViewContext";
import { GoogleMapsProvider } from "@/context/GoogleMapsProvider";
// Upload system configuration
import { configureUploader } from "@/lib/upload";
import { mediaApi } from "@/redux/api/media/mediaApi";
import { BuyboxSheetProvider } from "./modules/buybox/context/BuyboxSheetContext";
import { BuyboxOverlay } from "./modules/buybox/ui/BuyboxOverlay";

// Configure the global uploader BEFORE React renders anything that may call uploadFile / hooks.
configureUploader({
  presign: async ({ fileName, contentType, module, entityId }) => {
    // Use RTK Query mutation outside a component via store.dispatch
    const action = store.dispatch(
      mediaApi.endpoints.getUploadUrl.initiate({
        file_name: fileName,
        content_type: contentType,
        module,
        entity_id: entityId,
      }),
    );
    try {
      const resp = await action.unwrap();
      if (!resp.success || !resp.data) {
        throw new Error(resp.message || "Failed to obtain upload URL");
      }
      return resp.data; // matches PresignResponse shape
    } finally {
      // Optional: abort/unsubscribe if still active (mutation completes quickly normally)
      action.abort?.();
    }
  },
  // Provide any mime filtering you want; keep broad for now.
  allowedMimeTypes: [
    "image/png",
    "image/jpeg",
    "image/webp",
    "application/pdf",
  ],
  // 25MB limit example (adjust as needed)
  maxFileSizeBytes: 25 * 1024 * 1024,
  // Batch concurrency default (can be overridden per call)
  defaultConcurrency: 3,
  // Progress event throttle (ms) to reduce re-renders
  throttleMs: 120,
  // Optional: if you can derive a public URL pattern, add it here.
  // buildPublicUrl: (s3Key) => `https://cdn.example.com/${s3Key}`,
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        <BuyboxSheetProvider>
          <UISidebarProvider>
            <AppSidebarProvider>
              <GoogleMapsProvider>
                <PropertyViewProvider>
                  <WebSocketProvider>
                    <Toaster richColors />
                    <ToastProvider />
                    <BuyboxOverlay />
                    <RouterProvider router={router} />
                  </WebSocketProvider>
                </PropertyViewProvider>
              </GoogleMapsProvider>
            </AppSidebarProvider>
          </UISidebarProvider>
        </BuyboxSheetProvider>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
