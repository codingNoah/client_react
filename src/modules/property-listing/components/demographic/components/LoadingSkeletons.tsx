import React from 'react';
import { useTheme } from '../../../../../components/theme-provider';

export const LoadingSkeleton: React.FC = () => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const skeletonClasses = isDarkMode 
    ? 'bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800' 
    : 'bg-gradient-to-r from-[#f0f0f0] via-[#e0e0e0] to-[#f0f0f0]';

  return (
    <div className={`${skeletonClasses} bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] h-[300px] w-[300px] rounded-full`}></div>
  );
};

export const RaceLoadingSkeleton: React.FC = () => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const skeletonClasses = isDarkMode 
    ? 'bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800' 
    : 'bg-gradient-to-r from-[#f0f0f0] via-[#e0e0e0] to-[#f0f0f0]';

  return (
    <div id="raceLoading">
      <div className="flex justify-center flex-wrap" style={{ gap: '40px' }}>
        <LoadingSkeleton />
        <div className="grid grid-cols-1 gap-2 text-[10px]">
          {[...Array(6)].map((_, i) => (
            <div key={i} className={`${skeletonClasses} bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded h-4 w-[200px] mb-2`}></div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl overflow-clip border border-[#ECEDF3] flex-grow">
        {[...Array(7)].map((_, i) => (
          <div key={i} className={`${skeletonClasses} bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded h-5 w-full mb-2`}></div>
        ))}
      </div>
    </div>
  );
};

export const AgeLoadingSkeleton: React.FC = () => {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  
  const skeletonClasses = isDarkMode 
    ? 'bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800' 
    : 'bg-gradient-to-r from-[#f0f0f0] via-[#e0e0e0] to-[#f0f0f0]';

  return (
    <div id="ageLoading" className="mb-5 flex flex-col items-center">
      {[10, 20, 30, 57, 65, 90, 90, 70, 62, 53, 35, 20, 10].map((width, i) => (
        <div key={i} className={`${skeletonClasses} bg-[length:200%_100%] animate-[shimmer_1.5s_infinite] rounded h-[30px] w-full mb-2.5`} style={{ width: `${width}%` }}></div>
      ))}
    </div>
  );
};
