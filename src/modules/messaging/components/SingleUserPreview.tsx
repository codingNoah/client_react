import React from 'react';

interface SingleUserPreviewProps {
  user: any;
}

const SingleUserPreview: React.FC<SingleUserPreviewProps> = ({ user }) => {
  if (!user) return null;
  return (
    <div className="flex flex-col items-center py-8">
      <img src={user.avatar} alt={user.name} className="w-16 h-16 rounded-full mb-2" />
      <div className="font-semibold text-lg">{user.name}</div>
    </div>
  );
};

export default SingleUserPreview; 