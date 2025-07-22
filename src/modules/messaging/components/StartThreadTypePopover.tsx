import React from 'react';

interface StartThreadTypePopoverProps {
  onSelect: (type: 'property' | 'general' | 'direct') => void;
  onClose: () => void;
}

const StartThreadTypePopover: React.FC<StartThreadTypePopoverProps> = ({ onSelect, onClose }) => {
  return (
    <div className="absolute z-50 mt-2 right-0 w-56 bg-white rounded-xl shadow-lg border border-gray-100 flex flex-col py-2">
      <button
        className="px-4 py-3 text-left hover:bg-gray-100 rounded-xl text-gray-700 font-medium focus:bg-gray-100"
        onClick={() => { onSelect('property'); onClose(); }}
      >
        Start Property Thread
      </button>
      <button
        className="px-4 py-3 text-left hover:bg-gray-100 rounded-xl text-gray-700 font-medium focus:bg-gray-100"
        onClick={() => { onSelect('general'); onClose(); }}
      >
        Start General Message
      </button>
      <button
        className="px-4 py-3 text-left hover:bg-gray-100 rounded-xl text-gray-700 font-medium focus:bg-gray-100"
        onClick={() => { onSelect('direct'); onClose(); }}
      >
        Direct Message
      </button>
    </div>
  );
};

export default StartThreadTypePopover; 