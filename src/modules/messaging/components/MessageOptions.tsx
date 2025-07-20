import React, { useState, useRef, useEffect } from 'react';
import { EllipsisVertical } from 'lucide-react';
import Delete from '@/assets/images/delete.svg';
import Reply from '@/assets/images/Reply.svg';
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
}

const options = [
  { label: 'Reply', key: 'reply', icon: <span className="mr-2"><img src={Reply} alt="" /></span> },
  { label: 'Pin', key: 'pin', icon: <span className="mr-2"><img src={Pin} alt="" /></span> },
  { label: 'Star', key: 'star', icon: <span className="mr-2"><img src={Star} alt="" /></span> },
  { label: 'Edit', key: 'edit', icon: <span className="mr-2"><img src={Edit} alt="" /></span> },
  { label: 'Delete', key: 'delete', icon: <span className="mr-2"><img src={Delete} alt="" /></span>, destructive: true },
];

const MENU_HEIGHT = 220; // px, estimate

const MessageOptions: React.FC<MessageOptionsProps> = ({ onReply, onPin, onStar, onEdit, onDelete, direction = 'right' }) => {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const [openUp, setOpenUp] = useState(false);
  // ===== REMOVED STATE =====
  // const [align, setAlign] = useState<'left' | 'right'>(direction); // This was redundant and causing issues.

  // Close menu on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (btnRef.current && !btnRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  // On open, ONLY decide if menu should open up or down.
  // The horizontal alignment is now controlled by the `direction` prop.
  useEffect(() => {
    if (!open || !btnRef.current) return;
    const btnRect = btnRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - btnRect.bottom;
    const spaceAbove = btnRect.top;
    setOpenUp(spaceBelow < MENU_HEIGHT && spaceAbove > spaceBelow);
    
    // ===== REMOVED FAULTY LOGIC =====
    // The incorrect logic that calculated alignment based on window.innerWidth has been removed.
  }, [open]);

  // Map actions
  const actionMap: Record<string, (() => void) | undefined> = {
    reply: onReply,
    pin: onPin,
    star: onStar,
    edit: onEdit,
    delete: onDelete,
  };

  // ===== UPDATED POSITIONING LOGIC =====
  // Use the `direction` prop directly.
  // If direction is 'left', we align the menu's RIGHT edge (`right-0`).
  // If direction is 'right', we align the menu's LEFT edge (`left-0`).
  const horizontal = direction === 'left' ? 'right-0' : 'left-0';
  const vertical = openUp ? 'bottom-full mb-2' : 'top-full mt-2';

  return (
    <div className="relative select-none flex items-center">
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