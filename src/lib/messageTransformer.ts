import type { ChatMessage } from "@/modules/messaging/types/chatMessage";
import type { ChatMessageStatus } from "@/modules/messaging/types/chatMessage";


export interface RawGroupMessage {
  content: string;
  metadata: Record<string, any>;
  propertyId: string;
  groupId: string;
  messageType: 'user' | 'system';
  timestamp: string; 
  isPinned: 0 | 1;
  attachments: any[];  
  isDeleted: boolean;
  isRead: number;
  reactions: any[];
  isStarred: 0 | 1;
  messageId: string;
  userId: string;
  deletedBy?: string;
  deletedByUsers?: string[];
  editedAt?: number;
  parentMessageId?: string;
  status: ChatMessageStatus;
}

export interface RawOneToOneMessage {
  timestamp: number;
  isPinned: boolean;
  chatId: string;
  isEdited: boolean;
  editedAt: number;
  repliedTo: string;
  createdAt: string;
  attachments: any[];
  message: string;
  recipientId: string;
  isRead: number;
  isStarred: boolean;
  messageId: string;
  updatedAt: string;
  senderId: string;
  deletedForUsers: string[];
  isDeletedForEveryone: boolean;
  status: ChatMessageStatus;
}



export const transformMessageToChatMessage = (
  rawMessage: RawGroupMessage | RawOneToOneMessage
): ChatMessage => {
  if ('groupId' in rawMessage) {
    return {
      chatId: rawMessage.groupId,
      messageId: rawMessage.messageId,
      senderId: rawMessage.userId,
      recipientId: '', 
      message: rawMessage.content,
      timestamp: parseInt(rawMessage.timestamp, 10), 
      
      isSystem: rawMessage.messageType === 'system',
      
      isPinned: rawMessage.isPinned === 1,
      pinnedAt: rawMessage.isPinned === 1 ? parseInt(rawMessage.timestamp, 10) : undefined,

      isStarred: rawMessage.isStarred === 1,
      starredAt: rawMessage.isStarred === 1 ? Date.now() : undefined, 
      
      isRead: rawMessage.isRead,
      
      isDeletedForEveryone: rawMessage.isDeleted,
      deletedAt: rawMessage.isDeleted ? parseInt(rawMessage.timestamp, 10) : undefined,
      deletedForUsers: rawMessage.deletedByUsers,
      
      isEdited: !!rawMessage.editedAt,
      editedAt: rawMessage.editedAt,
      
      repliedTo: rawMessage.parentMessageId,

      attachments: rawMessage.attachments,
      status: rawMessage.status,
    };
  } else {
    
    return {
      chatId: rawMessage.chatId,
      messageId: rawMessage.messageId,
      repliedTo: rawMessage.repliedTo,
      senderId: rawMessage.senderId,
      recipientId: rawMessage.recipientId,
      message: rawMessage.message,
      timestamp: rawMessage.timestamp,
      isPinned: rawMessage.isPinned,
      isStarred: rawMessage.isStarred,
      isRead: rawMessage.isRead,
      isEdited: rawMessage.isEdited,
      editedAt: rawMessage.editedAt,
      isDeletedForEveryone: rawMessage.isDeletedForEveryone,
      deletedForUsers: rawMessage.deletedForUsers,
      attachments: rawMessage.attachments,  
      status: rawMessage.status,
    };
  }
}; 