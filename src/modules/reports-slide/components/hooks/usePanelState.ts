import { useState, useRef, useEffect } from 'react'
import { useSidebar } from "@/context/SidebarContext"

/**
 * Custom hook to manage panel expansion, width, and sidebar interactions
 */
export function usePanelState() {
  const [isExpanded, setIsExpanded] = useState(false)
  const { isCollapsed, toggleSidebar } = useSidebar()
  const [panelWidth, setPanelWidth] = useState<string>("100%")
  const [panelPreviousWidth, setpanelPreviousWidth] = useState<string>("100%")
  const isInital = useRef(true)
  const [expandedSections, setExpandedSections] = useState<string[]>([])
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({})

  // Update slide sidebar when elements panel expands
  useEffect(() => {
    const slideSidebar = document.querySelector('.sidebar-width-control') as HTMLElement
    const slideSidebarThumbnail = document.querySelector('.sidebar-thumbnail-control') as HTMLElement
    
    if (slideSidebar) {
      if (isExpanded) {
        slideSidebar.classList.remove('w-60')
        slideSidebarThumbnail.classList.remove('h-24')
        slideSidebar.classList.add('w-40')
        slideSidebarThumbnail.classList.add('h-16')
        if (!isCollapsed) {
          toggleSidebar()
        }
      } else {
        slideSidebar.classList.remove('w-40')
        slideSidebarThumbnail.classList.remove('h-16')
        slideSidebar.classList.add('w-60')
        slideSidebarThumbnail.classList.add('h-24')
      }
    }
  }, [isExpanded, isCollapsed, toggleSidebar])

  const handleToggle = () => {
    if (containerRef.current) {
      const parent = containerRef.current.parentElement
      if (parent) {
        const parentWidth = parent.getBoundingClientRect().width
        if (isInital.current || parseFloat(panelPreviousWidth) > parseFloat(panelWidth)) {
          setpanelPreviousWidth(`${parentWidth - 100}px`)
          setPanelWidth(`${parentWidth + 100}px`)
        } else {
          setpanelPreviousWidth(`${parentWidth + 100}px`)
          setPanelWidth(`${parentWidth - 100}px`)
        }
        isInital.current = false
      }
    }
  }

  const handleIconClick = (sectionId: string) => {
    setIsExpanded(true)
    setActiveSection(sectionId)
    setExpandedSections([sectionId])
    requestAnimationFrame(() => {
      const container = containerRef.current
      const target = sectionRefs.current[sectionId]
      if (container && target) {
        const containerRect = container.getBoundingClientRect()
        const targetRect = target.getBoundingClientRect()
        const offset = 12
        const top = container.scrollTop + (targetRect.top - containerRect.top) - offset
        container.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
      }
    })
  }

  return {
    // State
    isExpanded,
    setIsExpanded,
    panelWidth,
    panelPreviousWidth,
    expandedSections,
    setExpandedSections,
    activeSection,
    setActiveSection,
    
    // Refs
    containerRef,
    sectionRefs,
    
    // Handlers
    handleToggle,
    handleIconClick,
  }
}
