import { useState, useEffect } from 'react';
import { demographicData } from '../../../lib/data';
import type { DemographicData } from '../types/demographic.types';

export const useDemographicData = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [data, setData] = useState<DemographicData | null>(null);
  const [showContent, setShowContent] = useState<boolean>(false);
  const [showSkeletons, setShowSkeletons] = useState<boolean>(true);
  const [showErrors, setShowErrors] = useState<boolean>(false);

  const loadDemographicData = (): void => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      setShowSkeletons(true);
      setShowContent(false);
      setShowErrors(false);

      // Use the imported data directly
      setTimeout(() => {
        setData(demographicData);
        setShowSkeletons(false);
        setShowContent(true);
      }, 190);
    } catch (error) {
      console.error('Error loading demographic data:', error);
      setShowErrors(true);
      setShowSkeletons(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDemographicData();
  }, []);

  return {
    data,
    isLoading,
    showContent,
    showSkeletons,
    showErrors,
    loadDemographicData
  };
};
