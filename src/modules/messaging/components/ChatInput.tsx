"use client"

import React, { useState, useRef, useEffect, forwardRef } from "react"
import { Paperclip, Smile, Send } from "lucide-react"
import { useTypingIndicator } from "@/hooks/useTypingIndicator"
import { useAppSelector, useAppDispatch } from '@/redux/hook'
import { clearReplyToMessage, clearEditingMessage } from '@/redux/api/messaging/messagingSlice'

interface ChatInputProps {
  onSendMessage?: (message: string) => void
  onAttachFile?: () => void
  onEmojiClick?: () => void
  placeholder?: string
  disabled?: boolean
  chatId?: string
  chatType?: 'one_to_one' | 'group'
  threadId?: string | number
}

const ChatInput = forwardRef<HTMLTextAreaElement, ChatInputProps>(
  ({
    onSendMessage,
    onAttachFile,
    onEmojiClick,
    placeholder = "",
    disabled = false,
    chatId,
    chatType = 'one_to_one',
    threadId,
  }, ref) => {
    const [message, setMessage] = useState("")
    const [isExpanded, setIsExpanded] = useState(false)
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const dispatch = useAppDispatch()

    // Typing indicator hook
    const typing = useTypingIndicator(chatId || '', chatType);
    console.log('typing', "chatId", chatId, "chatType" , chatType);

    // Get reply and edit state from Redux
    const replyToMessage = useAppSelector(state => 
      threadId ? state.messaging.replyToMessage[String(threadId)] : null
    );
    const editingMessage = useAppSelector(state => 
      threadId ? state.messaging.editingMessage[String(threadId)] : null
    );

    // Initialize message with editing content if editing
    useEffect(() => {
      if (editingMessage) {
        setMessage(editingMessage.originalContent);
        setIsExpanded(true);
      } else {
        setMessage("");
        setIsExpanded(false);
      }
    }, [editingMessage]);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value
      setMessage(value)
      setIsExpanded(value.length > 0)

      // Trigger typing indicator if user is typing and chatId is available
      if (value.length > 0 && chatId) {
        typing.handleInputChange();
      }

      // Auto-resize textarea
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto"
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
      }
    }

    const handleSendMessage = () => {
      if (message.trim() && onSendMessage && !disabled) {
        // Stop typing when sending message
        typing.handleEnterPress();
        
        onSendMessage(message.trim())
        setMessage("")
        setIsExpanded(false)

        // Clear reply and edit state after sending
        if (threadId) {
          if (replyToMessage) {
            dispatch(clearReplyToMessage({ threadId }));
          }
          if (editingMessage) {
            dispatch(clearEditingMessage({ threadId }));
          }
        }

        // Reset textarea height
        if (textareaRef.current) {
          textareaRef.current.style.height = "auto"
        }
      }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault()
        handleSendMessage()
      }
    }

    const handleAttachFile = () => {
      if (onAttachFile && !disabled) {
        onAttachFile()
      }
    }

    const handleEmojiClick = () => {
      if (onEmojiClick && !disabled) {
        onEmojiClick()
      }
    }

    // const handleClearReply = () => {
    //   if (threadId) {
    //     dispatch(clearReplyToMessage({ threadId }));
    //   }
    // }

    useEffect(() => {
      if (textareaRef.current && !message) {
        textareaRef.current.style.height = "auto"
      }
    }, [message])

    // Cleanup typing state when component unmounts or chatId changes
    useEffect(() => {
      return () => {
        typing.cleanup();
      };
    }, [chatId])

    // Forward ref to textarea
    useEffect(() => {
      if (!ref) return;
      if (typeof ref === 'function') {
        ref(textareaRef.current);
      } else if (ref && typeof ref === 'object' && 'current' in ref) {
        (ref as React.RefObject<HTMLTextAreaElement | null>).current = textareaRef.current;
      }
    }, [ref]);

  return (
    <div className="flex flex-col">
      {/* Input Area */}
      <div
        className={`
          flex items-end gap-3 p-1 bg-surface-3 rounded-[0.75rem] 
          transition-all duration-200 ease-in-out
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        `}
      >
        {/* Attachment Button */}
        <button
          onClick={handleAttachFile}
          disabled={disabled}
          className="flex-shrink-0 p-2 text-muted-foreground hover:text-foreground transition-colors duration-200 hover:bg-accent rounded-full disabled:cursor-not-allowed"
          aria-label="Attach file"
          type="button"
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Text Input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onBlur={typing.handleInputBlur}
                         placeholder={editingMessage ? "Edit your message..." : replyToMessage ? "Reply to message..." : placeholder}
            disabled={disabled}
            rows={1}
            className={`
              w-full resize-none bg-transparent border-none outline-none
              text-foreground placeholder-muted-foreground
              font-sans text-sm leading-5
              transition-all duration-200 ease-in-out
              disabled:cursor-not-allowed
              ${isExpanded ? "py-2" : "py-1"}
            `}
            style={{
              minHeight: "24px",
              maxHeight: "120px",
              overflow: "hidden",
            }}
          />
          {!message && !isExpanded && (
            <div className="absolute left-0 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium pointer-events-none">
              Aa
            </div>
          )}
        </div>

        {/* Emoji Button */}
        <button
          onClick={handleEmojiClick}
          disabled={disabled}
          className="flex-shrink-0 py-2 text-muted-foreground hover:text-foreground transition-colors duration-200 hover:bg-accent rounded-full disabled:cursor-not-allowed"
          aria-label="Add emoji"
          type="button"
        >
          <Smile className="w-5 h-5" />
        </button>

        {/* Send Button */}
        <button
          onClick={handleSendMessage}
          disabled={disabled || !message.trim()}
          className={`
            flex-shrink-0 py-2 mr-1.5 rounded-full transition-all duration-200
            ${
              message.trim() && !disabled
                ? "text-muted-foreground"
                : "bg-muted text-muted-foreground cursor-not-allowed"
            }
          `}
          aria-label="Send message"
          type="button"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
});

export default ChatInput;
