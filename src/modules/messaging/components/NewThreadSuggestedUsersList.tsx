import React from 'react';

interface User {
  id: string;
  name: string;
  avatar: string;
  location: string;
  badge?: string;
  role?: string;
}

interface SuggestedUsersListProps {
  users: User[];
  onSelect: (user: User) => void;
}

const SuggestedUsersList: React.FC<SuggestedUsersListProps> = ({ users, onSelect }) => {
  if (users.length === 0) return null;
  return (
    <div className="flex flex-col divide-y max-h-40 overflow-y-auto">
      {users.map(user => (
        <div key={user.id} className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50">
          <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm truncate">{user.name}</div>
            <div className="text-xs text-gray-500 truncate">{user.location}</div>
          </div>
          {user.badge && (
            <span className="bg-green-100 text-green-800 rounded px-2 py-0.5 text-xs ml-2">{user.badge}</span>
          )}
          <button
            className="ml-2 text-blue-500 hover:text-blue-700 text-lg"
            onClick={() => onSelect(user)}
            aria-label={`Add ${user.name}`}
          >
            +
          </button>
        </div>
      ))}
    </div>
  );
};

export default SuggestedUsersList; 