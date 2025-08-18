import React from 'react';
import type { ErrorStateProps } from '../types/demographic.types';

export const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center py-10 px-5 border-2 border-dashed border-red-500 rounded-lg bg-red-50 text-center">
    <svg className="w-12 h-12 text-red-500 mb-4" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
        clipRule="evenodd"></path>
    </svg>
    <p className="text-red-500 text-base font-medium mb-4">{message}</p>
    <button 
      className="bg-red-500 text-white border-none py-2 px-4 rounded cursor-pointer text-sm font-medium transition-colors duration-200 hover:bg-red-600 disabled:bg-gray-500 disabled:cursor-not-allowed" 
      onClick={onRetry}
    >
      Retry
    </button>
  </div>
);
