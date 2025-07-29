import HorizontalAvatarStack from '@/components/shared/HorizontalAvatarStack';
import type { Thread } from '@/modules/messaging/components/MessageListItem';
import { shortenString } from '@/lib/utils';
import MoreIcon from '@/assets/images/more.svg';
import DismissIcon from '@/assets/images/dismiss.svg';
import MinimizeIcon from '@/assets/images/minimize.svg';
import clsx from 'clsx';

interface ChatViewHeaderProps {
  thread: Thread;
  isMobile: boolean;
  onBack: () => void;
  onMinimize?: () => void;
}

const ChatViewHeader: React.FC<ChatViewHeaderProps> = ({ thread, isMobile, onBack, onMinimize }) => (
  <div className={clsx("flex items-center rounded-tr-[1rem] rounded-tl-[1rem] justify-between px-4 py-3 border-b border-border bg-card", isMobile && "sticky top-[3.75rem] z-10")}>
    <div className="flex items-center">
      {/* Back button for mobile */}
      {isMobile && (
        <button onClick={onBack} className="mr-2 p-1 rounded hover:bg-accent">
          <svg width="1.5rem" height="1.5rem" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      )}
      {/* Avatar and name */}
      <HorizontalAvatarStack avatars={thread.avatars} totalCount={thread.avatars.length} size={32} />
      <span className="font-semibold text-[0.75rem] ml-2">{shortenString(thread.names, 16)}</span>
      {thread.type !== 'one-on-one' && (
        <button>
          <img src={MoreIcon} alt="" />
        </button>
      )}
    </div>
    {/* Controls for desktop and mobile minimize */}
    <div className="flex items-center gap-2">
      {/* {isMobile && onMinimize && (
        <button onClick={onMinimize} className="rounded hover:bg-accent" aria-label="Minimize">
          <img src={MinimizeIcon} alt="" />
        </button>
      )} */}
      {!isMobile && onMinimize && (
        <button onClick={onMinimize} className="rounded hover:bg-accent" aria-label="Minimize">
          <img src={MinimizeIcon} alt="" />
        </button>
      )}
      {!isMobile && (
        <button onClick={onBack} className="rounded hover:bg-accent" aria-label="Close">
          <img src={DismissIcon} alt="" />
        </button>
      )}
    </div>
  </div>
);

export default ChatViewHeader;