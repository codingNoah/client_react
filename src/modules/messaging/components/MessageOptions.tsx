import React, { useRef, useEffect, useState } from 'react';
import { EllipsisVertical } from 'lucide-react';
import Delete from '@/assets/images/delete.svg';
import Reply from '@/assets/images/reply.svg';
import Star from '@/assets/images/star.svg';
import Pin from '@/assets/images/pin.svg';
import Edit from '@/assets/images/forward.svg';

interface MessageOptionsProps {
  onReply?: () => void;
  onPin?: () => void;
  onStar?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  direction?: 'left' | 'right';
  // New props to control the component from the parent
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const options = [
  { label: 'Reply', key: 'reply', icon: <span className="mr-2"><img src={Reply} alt="" /></span> },
  { label: 'Pin', key: 'pin', icon: <span className="mr-2"><img src={Pin} alt="" /></span> },
  { label: 'Star', key: 'star', icon: <span className="mr-2"><img src={Star} alt="" /></span> },
  { label: 'Edit', key: 'edit', icon: <span className="mr-2"><img src={Edit} alt="" /></span> },
  { label: 'Delete', key: 'delete', icon: <span className="mr-2"><img src={Delete} alt="" /></span>, destructive: true },
];

const MENU_HEIGHT = 220;

const MessageOptions: React.FC<MessageOptionsProps> = ({
  onReply,
  onPin,
  onStar,
  onEdit,
  onDelete,
  direction = 'right',
  isOpen,
  onToggle,
  onClose,
}) => {
  // The component no longer has its own `open` state.
  const btnRef = useRef<HTMLButtonElement>(null);
  const [openUp, setOpenUp] = useState(false);

  // Close menu on outside click - this is now handled by the parent
  // to ensure consistency, but we keep a local one for clicks within the message item but outside the menu itself.
  useEffect(() => {
    if (!isOpen) return;
    function handleClick(e: MouseEvent) {
      if (btnRef.current && !btnRef.current.contains(e.target as Node)) {
        onClose(); // Tell parent to close
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen, onClose]);


  // On open, decide if menu should open up or down.
  useEffect(() => {
    if (!isOpen || !btnRef.current) return;
    const btnRect = btnRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - btnRect.bottom;
    const spaceAbove = btnRect.top;
    setOpenUp(spaceBelow < MENU_HEIGHT && spaceAbove > spaceBelow);
  }, [isOpen]);

  const actionMap: Record<string, (() => void) | undefined> = {
    reply: onReply,
    pin: onPin,
    star: onStar,
    edit: onEdit,
    delete: onDelete,
  };

  const horizontal = direction === 'left' ? 'right-0' : 'left-0';
  const vertical = openUp ? 'bottom-full mb-2' : 'top-full mt-2';

  return (
    <div className="relative select-none flex items-center">
      <button
        ref={btnRef}
        className="p-1 rounded-full hover:bg-accent focus:bg-accent transition-colors"
        aria-label="Message options"
        tabIndex={0}
        onClick={onToggle} // Use the onToggle function from props
      >
        <EllipsisVertical className="w-5 h-5 text-muted-foreground" />
      </button>

      {/* The menu is now rendered based on the isOpen prop from the parent */}
      {isOpen && (
        <div
          className={`absolute z-50 min-w-[160px] bg-popover border border-border rounded-lg shadow-lg py-2 flex flex-col animate-fade-in ${horizontal} ${vertical}`}
          style={{ width: 200 }}
        >
          {options.map((opt) => (
            <button
              key={opt.key}
              className={
                `flex items-center w-full px-4 py-2 text-left text-sm hover:bg-accent focus:bg-accent transition-colors ` +
                (opt.destructive ? 'text-red-600' : 'text-foreground')
              }
              onClick={() => {
                onClose(); // Use the onClose function from props before performing the action
                actionMap[opt.key]?.();
              }}
            >
              {opt.icon}
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MessageOptions;
