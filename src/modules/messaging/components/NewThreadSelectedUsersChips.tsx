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
    <div className="inline-flex flex-wrap gap-2 px-4 py-2">
      {users.map(user => (
        <span key={user.id} className="flex items-center gap-2 bg-[#CCE0FF] text-[#0066FF] rounded-[0.3125rem] px-2 py-1 text-xs">
          {user.name}
          <button
            className="ml-1 text-[#007AFF] hover:text-red-500"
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