import React from 'react';

interface UserProfileClusterProps {
  avatars: string[]; // Array of up to 4 avatar URLs (sample)
  totalCount: number; // Total number of members
  size?: number; // Avatar size in px (default 40)
}

const UserProfileCluster: React.FC<UserProfileClusterProps> = ({ avatars, totalCount, size = 40 }) => {
  // Helper for avatar style
  const avatarStyle = {
    width: size,
    height: size,
    fontFamily: 'var(--font-sans)',
  } as React.CSSProperties;

  // 1 avatar: centered
  if (avatars.length === 1) {
    return (
      <div className="flex justify-center items-center" style={{ width: size, height: size }}>
        <img
          src={avatars[0]}
          alt="Avatar"
          className="rounded-full border-2 border-border object-cover bg-card"
          style={avatarStyle}
        />
      </div>
    );
  }

  // 2 avatars: side by side, centered
  if (avatars.length === 2) {
    return (
      <div className="flex justify-center items-center" style={{ width: size * 2 - size * 0.4, height: size }}>
        <img
          src={avatars[0]}
          alt="Avatar"
          className="rounded-full border-2 border-border object-cover bg-card"
          style={{ ...avatarStyle, zIndex: 2 }}
        />
        <img
          src={avatars[1]}
          alt="Avatar"
          className="rounded-full border-2 border-border object-cover bg-card -ml-4"
          style={{ ...avatarStyle, zIndex: 1 }}
        />
      </div>
    );
  }

  // 3 avatars: triangle (2 top, 1 bottom center)
  if (avatars.length === 3) {
    return (
      <div className="relative" style={{ width: size * 2, height: size * 1.5 }}>
        <img
          src={avatars[0]}
          alt="Avatar"
          className="absolute left-0 top-0 rounded-full border-2 border-border object-cover bg-card"
          style={{ ...avatarStyle, zIndex: 3 }}
        />
        <img
          src={avatars[1]}
          alt="Avatar"
          className="absolute right-0 top-0 rounded-full border-2 border-border object-cover bg-card"
          style={{ ...avatarStyle, zIndex: 2 }}
        />
        <img
          src={avatars[2]}
          alt="Avatar"
          className="absolute left-1/2 -translate-x-1/2 bottom-0 rounded-full border-2 border-border object-cover bg-card"
          style={{ ...avatarStyle, zIndex: 1 }}
        />
      </div>
    );
  }

  // 4 avatars, but totalCount <= 4: 2x2 grid
  if (avatars.length === 4 && totalCount === 4) {
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-0" style={{ width: size * 1.7, height: size * 1.7 }}>
        {avatars.map((src, idx) => (
          <img
            key={idx}
            src={src}
            alt="Avatar"
            className="rounded-full border-2 border-border object-cover bg-card"
            style={avatarStyle}
          />
        ))}
      </div>
    );
  }

  // 4 avatars, but totalCount > 4: 3 avatars + '+N' badge in 2x2 grid
  if (avatars.length === 4 && totalCount > 4) {
    const plusN = totalCount - 3;
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-0" style={{ width: size * 1.7, height: size * 1.7 }}>
        <img
          src={avatars[0]}
          alt="Avatar"
          className="rounded-full border-2 border-border object-cover bg-card"
          style={avatarStyle}
        />
        <img
          src={avatars[1]}
          alt="Avatar"
          className="rounded-full border-2 border-border object-cover bg-card"
          style={avatarStyle}
        />
        <img
          src={avatars[2]}
          alt="Avatar"
          className="rounded-full border-2 border-border object-cover bg-card"
          style={avatarStyle}
        />
        <span
          className="rounded-full bg-muted text-muted-foreground border-2 border-border flex items-center justify-center text-base font-semibold font-sans"
          style={{
            width: size,
            height: size,
            fontFamily: 'var(--font-sans)',
          }}
        >
          +{plusN}
        </span>
      </div>
    );
  }

  // Fallback (should not happen)
  return null;
};

export default UserProfileCluster; 