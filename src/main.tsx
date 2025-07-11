import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import './index.css'
import { router } from '@/routes/routes.ts'
import { Toaster } from '@/components/ui/sonner'
import { ThemeProvider } from "@/components/theme-provider"
import { SidebarProvider } from '@/components/ui/sidebar'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SidebarProvider>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        <Toaster richColors />
        <RouterProvider router={router}/>
      </ThemeProvider>
    </SidebarProvider>
  </StrictMode>
)
