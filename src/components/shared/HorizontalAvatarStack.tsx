
interface HorizontalAvatarStackProps  {
  avatars: string[]; // Array of avatar image URLs (up to 4)
  totalCount: number; // Total number of members
  size?: number; // Avatar size in px (default 40)
};

const HorizontalAvatarStack: React.FC<HorizontalAvatarStackProps> = ({
  avatars,
  totalCount,
  size = 40,
}) => {
  // Show up to 4 avatars, if more, show "+N"
  const maxAvatars = 3;
  const avatarsToShow = avatars.slice(0, totalCount > maxAvatars ? maxAvatars - 1 : maxAvatars);
  const showPlus = totalCount > maxAvatars;
  const plusCount = totalCount - (maxAvatars - 1);

  return (
    <div className="flex items-center">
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
              zIndex: avatarsToShow.length - idx,
            }}
          />
        ))}
        {showPlus && (
          <span
            className="rounded-full bg-muted text-muted-foreground border-2 border-border flex items-center justify-center text-base font-semibold"
            style={{
              width: size,
              height: size,
              zIndex: 0,
            }}
          >
            +{plusCount}
          </span>
        )}
      </div>
    </div>
  );
};

export default HorizontalAvatarStack;