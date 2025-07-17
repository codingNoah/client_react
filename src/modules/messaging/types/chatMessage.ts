export type ChatMessageStatus = 'pending' | 'sent' | 'delivered' | 'read' | 'failed';

export interface ChatMessageAttachment {
  id: string;
  type: 'image' | 'file';
  url: string;
  name?: string;
  size?: number;
  extension?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderAvatar?: string;
  content: string;
  time: string;
  isSystem?: boolean;
  isReply?: boolean;
  replyTo?: ChatMessage;
  isDeleted?: boolean;
  editedAt?: string;
  deletedBy?: string;
  attachments?: ChatMessageAttachment[];
  status?: ChatMessageStatus;
  isPinned?: boolean;
  isStarred?: boolean;
} 