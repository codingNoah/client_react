import React from 'react';

interface User {
  id: string;
  name: string;
  avatar: string;
}

interface SelectedUsersChipsProps {
  users: User[];
  onRemove: (userId: string) => void;
}

const SelectedUsersChips: React.FC<SelectedUsersChipsProps> = ({ users, onRemove }) => {
  if (users.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2 px-4 py-2 border-b bg-gray-50">
      {users.map(user => (
        <span key={user.id} className="flex items-center gap-1 bg-blue-100 text-blue-800 rounded-full px-2 py-1 text-xs">
          <img src={user.avatar} alt={user.name} className="w-5 h-5 rounded-full mr-1" />
          {user.name}
          <button
            className="ml-1 text-blue-500 hover:text-red-500"
            onClick={() => onRemove(user.id)}
            aria-label={`Remove ${user.name}`}
          >
            ×
          </button>
        </span>
      ))}
    </div>
  );
};

export default SelectedUsersChips; 