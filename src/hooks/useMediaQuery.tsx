// src/hooks/useMediaQuery.ts (Corrected Version)

import { useState, useEffect } from "react";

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
