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
  chatId: string;
  messageId: string;
  senderAvatar?: string;
  timestamp: number;
  senderId: string;
  recipientId: string;
  message: string;
  repliedTo?: string;
  isRead?: number;
  deletedAt?: number;
  deletedForUsers?: string[];
  isDeletedForEveryone?: boolean;
  isEdited?: boolean;
  editedAt?: number;
  isStarred?: boolean;
  starredAt?: number;
  isPinned?: boolean;
  pinnedAt?: number;
  attachments?: ChatMessageAttachment[];
  isSystem?: boolean;
  status?: ChatMessageStatus;
}


