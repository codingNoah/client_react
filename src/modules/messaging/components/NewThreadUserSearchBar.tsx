import React from 'react';
import { Search } from 'lucide-react'
import clsx from 'clsx';

interface UserSearchBarProps {
  value: string;
  onChange: (val: string) => void;
}

const UserSearchBar: React.FC<UserSearchBarProps> = ({ value, onChange }) => {
  return (
    <div
      className={clsx(
        "py-3 px-4 border-b items-center gap-2 inline-flex w-full",
      )}
    >
      <input
        className="flex-1 outline-none border-none bg-transparent text-sm"
        placeholder="Search for people..."
        value={value}
        onChange={e => onChange(e.target.value)}
      />
      <span className="text-gray-400">
        <Search className="text-[#6C6D89] dark:text-[#A1A1C2]" />
      </span>
    </div>
  );
};

export default UserSearchBar; 