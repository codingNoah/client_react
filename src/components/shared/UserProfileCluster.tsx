import React from 'react';

interface UserProfileClusterProps {
  avatars: string[]; // Array of avatar URLs
  totalCount: number; // Total number of members
  size?: number; // Avatar size in px (default 40)
}

const UserProfileCluster: React.FC<UserProfileClusterProps> = ({ avatars, totalCount, size = 40 }) => {
  const maxAvatars = 3;
  const avatarsToShow = avatars.slice(0, maxAvatars);
  const remaining = totalCount - avatarsToShow.length;

  return (
    <div className="flex -space-x-2">
      {avatarsToShow.map((src, idx) => (
        <img
          key={idx}
          src={src}
          alt="Avatar"
          className="rounded-full border-2 border-border object-cover bg-card"
          style={{
            width: size,
            height: size,
            zIndex: 10 - idx,
            fontFamily: 'var(--font-sans)',
          }}
        />
      ))}
      {remaining > 0 && (
        <span
          className="rounded-full bg-muted text-muted-foreground border-2 border-border flex items-center justify-center text-base font-semibold font-sans"
          style={{
            width: size,
            height: size,
            zIndex: 7,
            fontFamily: 'var(--font-sans)',
          }}
        >
          +{remaining}
        </span>
      )}
    </div>
  );
};

export default UserProfileCluster; 