import { useState } from 'react'
import { createRoot } from "react-dom/client"

/**
 * Hook for generating demographic chart previews using html2canvas
 * Provides functionality to render React components to canvas images
 */
export function useDemographicPreviews() {
  const [demoPreviews, setDemoPreviews] = useState<Record<string, string>>({})

  const ensurePreview = async (key: string, factory: () => React.ReactElement) => {
    if (demoPreviews[key]) return demoPreviews[key]
    
    const { default: _html2canvas } = await import('html2canvas')
    const container = document.createElement('div')
    container.style.position = 'fixed'
    container.style.left = '-99999px'
    container.style.top = '-99999px'
    container.style.width = '800px'
    container.style.height = '400px'
    container.style.background = '#ffffff'
    container.style.padding = '12px'
    document.body.appendChild(container)
    
    const wrapper = document.createElement('div')
    wrapper.style.width = '100%'
    wrapper.style.height = '100%'
    container.appendChild(wrapper)
    
    const offscreenRoot = createRoot(wrapper)
    offscreenRoot.render(factory())
    
    // give Chart.js time to render
    await new Promise((r) => setTimeout(r, 700))
    
    try {
      const hasCanvas = !!wrapper.querySelector('canvas')
      const canvas = await _html2canvas(container, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
        allowTaint: true,
        // Chart.js content inside <canvas> often renders blank with foreignObjectRendering
        foreignObjectRendering: hasCanvas ? false : true,
      })
      const dataUrl = canvas.toDataURL('image/png', 1.0)
      setDemoPreviews((prev) => ({ ...prev, [key]: dataUrl }))
      return dataUrl
    } catch {
      // fall back to a blank image to avoid white flash without crashing
      const fallback = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHWgK5r8w6owAAAABJRU5ErkJggg=='
      setDemoPreviews((prev) => ({ ...prev, [key]: fallback }))
      return fallback
    } finally {
      offscreenRoot.unmount()
      document.body.removeChild(container)
    }
  }

  return {
    demoPreviews,
    ensurePreview
  }
}
