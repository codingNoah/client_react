import React from 'react';
import SampleBadge from '@/assets/images/sample_badge.svg'
import AddSuggested from '@/assets/images/add_suggested.svg'
import { MapPin } from "lucide-react"

interface User {
  id: string;
  name: string;
  avatar: string;
  location: string;
  badge?: string;
  role?: string;
}

interface SuggestedUserItemProps {
  user: User;
  onSelect: (user: User) => void;
}

const SuggestedUserItem: React.FC<SuggestedUserItemProps> = ({ user, onSelect }) => (
  <div
    className="flex items-center justify-between gap-3 px-4 py-4 hover:bg-gray-50 dark:hover:bg-[#232334]"
    onClick={(e) => {
      e.stopPropagation();
      onSelect(user);
    }}
  >
    <div className="flex gap-2.5 items-center">
      <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
      <div className="flex-col min-w-0">
        <div className="flex">
          <div className="font-medium text-sm truncate text-foreground dark:text-white">{user.name}</div>
          <span className="rounded px-2 py-0.5 text-xs ml-2">
            <img src={SampleBadge} alt="user's badge" />
          </span>
        </div>
        <div className="flex gap-2 items-center">
          <div className="flex gap-1">
            <span>
              <MapPin className="w-3.5 h-3.5 text-[red] dark:text-red-400" />
            </span>
            <span className="text-[#3A3D5A] dark:text-[#C3C6E0] text-[0.75rem]">{user.location}</span>
          </div>
          <span className="bg-[#DFF9E5] dark:bg-[#23402C] text-[#22973F] dark:text-[#7CFB9B] font-light rounded-[0.25rem] px-1.5 py-[0.0625rem]">
            Acquisitions
          </span>
        </div>
      </div>
    </div>
    <button
      className="ml-2 text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-lg"
      onClick={(e) => {
        e.stopPropagation();
        onSelect(user);
      }}
      aria-label={`Add ${user.name}`}
    >
      <img src={AddSuggested} alt="A button to add suggested user" />
    </button>
  </div>
);

export default SuggestedUserItem;