import React from 'react';

interface UserSearchBarProps {
  value: string;
  onChange: (val: string) => void;
}

const UserSearchBar: React.FC<UserSearchBarProps> = ({ value, onChange }) => {
  return (
    <div className="p-4 border-b flex items-center gap-2">
      <span className="text-gray-400">
        <svg width="18" height="18" fill="none" viewBox="0 0 24 24"><path d="M21 21l-4.35-4.35" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="11" cy="11" r="7" stroke="#888" strokeWidth="2"/></svg>
      </span>
      <input
        className="flex-1 outline-none border-none bg-transparent text-sm"
        placeholder="Search for people..."
        value={value}
        onChange={e => onChange(e.target.value)}
      />
    </div>
  );
};

export default UserSearchBar; 