import React, { useState, useRef, useEffect } from 'react';
import { EllipsisVertical } from 'lucide-react';

interface MessageOptionsProps {
  onReply?: () => void;
  onPin?: () => void;
  onStar?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  direction?: 'left' | 'right';
  messageRef?: React.RefObject<HTMLDivElement | null>;
}

const options = [
  { label: 'Reply', key: 'reply', icon: <span className="mr-2">↩️</span> },
  { label: 'Pin', key: 'pin', icon: <span className="mr-2">📌</span> },
  { label: 'Star', key: 'star', icon: <span className="mr-2">⭐</span> },
  { label: 'Edit', key: 'edit', icon: <span className="mr-2">✏️</span> },
  { label: 'Delete', key: 'delete', icon: <span className="mr-2">🗑️</span>, destructive: true },
];

const MessageOptions: React.FC<MessageOptionsProps> = ({ onReply, onPin, onStar, onEdit, onDelete, direction = 'right', messageRef }) => {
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

  // Scroll message into view if menu is clipped
  useEffect(() => {
    if (!open || !menuRef.current || !messageRef?.current) return;
    setTimeout(() => {
      const menu = menuRef.current;
      const chatWindow = document.querySelector('.message-list-scrollable') || document.querySelector('.chat-window');
      if (menu && chatWindow) {
        const menuRect = menu.getBoundingClientRect();
        const chatRect = chatWindow.getBoundingClientRect();
        if (menuRect.bottom > chatRect.bottom) {
          messageRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      }
    }, 0);
  }, [open, messageRef]);

  // Map actions
  const actionMap: Record<string, (() => void) | undefined> = {
    reply: onReply,
    pin: onPin,
    star: onStar,
    edit: onEdit,
    delete: onDelete,
  };

  return (
    <div className="relative select-none">
      <button
        ref={btnRef}
        className="p-1 rounded-full hover:bg-accent focus:bg-accent transition-colors"
        aria-label="Message options"
        tabIndex={0}
        onClick={() => setOpen((v) => !v)}
      >
        <EllipsisVertical className="w-5 h-5 text-muted-foreground" />
      </button>
      {open && (
        <div
          ref={menuRef}
          className={
            `absolute z-50 min-w-[160px] top-7 bg-popover border border-border rounded-lg shadow-lg py-2 flex flex-col animate-fade-in ` +
            (direction === 'left' ? 'left-0' : 'right-0')
          }
        >
          {options.map((opt) => (
            <button
              key={opt.key}
              className={
                `flex items-center w-full px-4 py-2 text-left text-sm hover:bg-accent focus:bg-accent transition-colors ` +
                (opt.destructive ? 'text-red-600' : 'text-foreground')
              }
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