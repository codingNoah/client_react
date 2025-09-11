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
    const slideSidebars = document.querySelectorAll('.sidebar-width-control') as NodeListOf<HTMLElement>;
    const slideSidebarThumbnails = document.querySelectorAll('.sidebar-thumbnail-control') as NodeListOf<HTMLElement>;

    slideSidebars.forEach((slideSidebar) => {
      if (isExpanded) {
        slideSidebar.classList.remove('w-60');
        slideSidebar.classList.add('w-40');
      } else {
        slideSidebar.classList.remove('w-40');
        slideSidebar.classList.add('w-60');
      }
    });

    slideSidebarThumbnails.forEach((slideSidebarThumbnail) => {
      if (isExpanded) {
        slideSidebarThumbnail.classList.remove('h-24');
        slideSidebarThumbnail.classList.add('h-16');
      } else {
        slideSidebarThumbnail.classList.remove('h-16');
        slideSidebarThumbnail.classList.add('h-24');
      }
    });

    if (isExpanded && !isCollapsed) {
      toggleSidebar();
    }
  }, [isExpanded, isCollapsed, toggleSidebar]);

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
