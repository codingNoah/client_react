import { createContext, useState, useContext, type ReactNode } from 'react'

type SidebarContextType = {
    isCollapsed: boolean
    toggleSidebar: () => void
    isMobileSidebarOpen: boolean
    setIsMobileSidebarOpen: (isOpen: boolean) => void
    toggleMobileSidebar: () => void
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined)

export const SidebarProvider = ({ children }: { children: ReactNode }) => {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

    const toggleSidebar = () => {
        setIsCollapsed(prev => !prev)
    }

    const toggleMobileSidebar = () => {
        setIsMobileSidebarOpen(prev => !prev)
    }

    return (
        <SidebarContext.Provider
            value={{
                isCollapsed,
                toggleSidebar,
                isMobileSidebarOpen,
                setIsMobileSidebarOpen,
                toggleMobileSidebar
            }}
        >
            {children}
        </SidebarContext.Provider>
    )
}

export const useSidebar = () => {
    const context = useContext(SidebarContext)
    if (context === undefined) {
        throw new Error('useSidebar must be used within a SidebarProvider')
    }
    return context
}
