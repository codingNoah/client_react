// src/hooks/useMediaQuery.ts (Corrected Version)

import { useState, useEffect } from "react";

/**
 * A custom React hook that tracks the state of a CSS media query.
 *
 * This hook allows components to respond to changes in the browser's viewport.
 * It safely handles server-side rendering by defaulting to `false` and only
 * evaluating the media query on the client-side. The hook listens for changes
 * and updates the component's state accordingly.
 *
 * @param query The CSS media query string to watch (e.g., '(min-width: 768px)').
 * @returns A boolean value: `true` if the media query matches, `false` otherwise.
 *
 * @example
 * ```tsx
 * import { useMediaQuery } from './hooks/useMediaQuery';
 *
 * const ResponsiveComponent = () => {
 *   const isMobile = useMediaQuery('(max-width: 767px)');
 * };
 * ```
 */
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    // This effect will only run on the client, where window is defined.
    const mediaQueryList = window.matchMedia(query);

    // Define a function to update state based on the media query's status
    const listener = () => {
      setMatches(mediaQueryList.matches);
    };

    // Run the listener once to set the initial state correctly on the client.
    listener();

    // Add the listener for future changes. 'change' is more efficient than 'resize'.
    mediaQueryList.addEventListener("change", listener);

    // Return a cleanup function to remove the listener when the component unmounts.
    return () => {
      mediaQueryList.removeEventListener("change", listener);
    };
  }, [query]); // Only re-run the effect if the query string itself changes.

  return matches;
};
