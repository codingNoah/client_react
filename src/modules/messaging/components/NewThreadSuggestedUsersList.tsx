import React from 'react';
import SuggestedUserItem from '@/modules/messaging/components/SuggestedUserItem';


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
    <div className="flex flex-col divide-y overflow-y-auto" style={{scrollbarWidth: "none"}}>
      {users.map(user => (
        <SuggestedUserItem key={user.id} user={user} onSelect={onSelect} />
      ))}
    </div>
  );
};

export default SuggestedUsersList; 