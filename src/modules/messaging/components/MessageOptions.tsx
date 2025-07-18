import React, { useState, useRef, useEffect } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { EllipsisVertical } from 'lucide-react'; // Use lucide-react or your icon lib

interface MessageOptionsProps {
  onReply?: () => void;
  onPin?: () => void;
  onStar?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

const options = [
  { label: 'Reply', key: 'reply', icon: <span className="mr-2">↩️</span> },
  { label: 'Pin', key: 'pin', icon: <span className="mr-2">📌</span> },
  { label: 'Star', key: 'star', icon: <span className="mr-2">⭐</span> },
  { label: 'Edit', key: 'edit', icon: <span className="mr-2">✏️</span> },
  { label: 'Delete', key: 'delete', icon: <span className="mr-2">🗑️</span> },
];

const MessageOptions: React.FC<MessageOptionsProps> = ({ onReply, onPin, onStar, onEdit, onDelete }) => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        btnRef.current &&
        !btnRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  // Desktop: open on hover, Mobile: open on click
  const triggerProps = isMobile
    ? {
        onClick: () => setOpen((v) => !v),
      }
    : {
        onMouseEnter: () => setOpen(true),
        onMouseLeave: () => setOpen(false),
      };

  // Map actions
  const actionMap: Record<string, (() => void) | undefined> = {
    reply: onReply,
    pin: onPin,
    star: onStar,
    edit: onEdit,
    delete: onDelete,
  };

  return (
    <div className="relative select-none" {...(!isMobile ? { onMouseLeave: () => setOpen(false) } : {})}>
      <button
        ref={btnRef}
        className="p-1 rounded-full hover:bg-accent focus:bg-accent transition-colors"
        aria-label="Message options"
        tabIndex={0}
        {...triggerProps}
      >
        <EllipsisVertical className="w-5 h-5 text-muted-foreground" />
      </button>
      {open && (
        <div
          ref={menuRef}
          className="absolute z-50 min-w-[160px] right-0 top-7 bg-popover border border-border rounded-lg shadow-lg py-2 flex flex-col animate-fade-in"
        >
          {options.map((opt) => (
            <button
              key={opt.key}
              className="flex items-center w-full px-4 py-2 text-left text-sm hover:bg-accent focus:bg-accent transition-colors"
              onClick={() => {
                setOpen(false);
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