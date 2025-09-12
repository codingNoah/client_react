/**
 * Utility functions for handling template bindings in slide elements
 */

/**
 * Resolves template bindings for image elements based on property data
 * @param element - The slide element with potential template binding
 * @param propertyData - The property data to resolve bindings against
 * @returns The resolved element with updated image data
 */
export function resolveImageTemplateBinding(element: any, propertyData: any) {
  if (!element.templateBinding || element.type !== 'image') {
    return element;
  }

  // Handle property.images[index] binding
  if (element.templateBinding.startsWith('property.images[')) {
    const match = element.templateBinding.match(/property\.images\[(\d+)\]/);
    if (match) {
      const index = parseInt(match[1], 10);
      const images = propertyData?.images || [];
      
      if (images[index]) {
        const imageData = images[index];
        const base = (import.meta as any).env?.VITE_PRESENTATIONS_API_BASE_URL;
        
        return {
          ...element,
          src: imageData.previewUrl || imageData.downloadUrl || 
               (base && (imageData.s3Key || imageData.s3_key) ? 
                 `${base}/redirect-file/${imageData.s3Key || imageData.s3_key}` : 
                 imageData.url || ''),
          originalSrc: imageData.url || '',
          s3Key: imageData.s3Key || imageData.s3_key,
          alt: `Property Image ${index + 1}`,
        };
      }
    }
  }

  return element;
}

/**
 * Resolves all template bindings in a slide's elements
 * @param slide - The slide containing elements with template bindings
 * @param propertyData - The property data to resolve bindings against
 * @returns The slide with all bindings resolved
 */
export function resolveSlideTemplateBindings(slide: any, propertyData: any) {
  if (!slide?.elements) {
    return slide;
  }

  return {
    ...slide,
    elements: slide.elements.map((element: any) => resolveImageTemplateBinding(element, propertyData))
  };
}

/**
 * Extracts template binding information from an element
 * @param element - The slide element
 * @returns Object containing binding type and metadata
 */
export function getTemplateBindingInfo(element: any) {
  if (!element.templateBinding) {
    return null;
  }

  // Handle property.images[index] binding
  const imageMatch = element.templateBinding.match(/property\.images\[(\d+)\]/);
  if (imageMatch) {
    return {
      type: 'property_image',
      index: parseInt(imageMatch[1], 10),
      binding: element.templateBinding
    };
  }

  // Handle other property bindings (text elements)
  if (element.templateBinding.startsWith('property.')) {
    return {
      type: 'property_field',
      field: element.templateBinding.replace('property.', ''),
      binding: element.templateBinding
    };
  }

  return {
    type: 'unknown',
    binding: element.templateBinding
  };
}

/**
 * Validates if a template binding is valid for the given property data
 * @param element - The slide element with template binding
 * @param propertyData - The property data to validate against
 * @returns Whether the binding is valid and resolvable
 */
export function validateTemplateBinding(element: any, propertyData: any): boolean {
  if (!element.templateBinding) {
    return true; // No binding to validate
  }

  const bindingInfo = getTemplateBindingInfo(element);
  
  if (!bindingInfo) {
    return false;
  }

  switch (bindingInfo.type) {
    case 'property_image':
      const images = propertyData?.images || [];
      return bindingInfo.index !== undefined && bindingInfo.index >= 0 && bindingInfo.index < images.length;
    
    case 'property_field':
      // Check if the property field exists
      const fieldPath = bindingInfo.field.split('.');
      let current = propertyData;
      for (const segment of fieldPath) {
        if (current && typeof current === 'object' && segment in current) {
          current = current[segment];
        } else {
          return false;
        }
      }
      return true;
    
    default:
      return false;
  }
}
