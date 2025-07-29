export interface UserPropertiesWithThread {
  userId: string;
  propertyId: string;
  lastMessageTimestampOfAllThreads: number;
  numberOfThreads: number;
  threadsTotalUnreadCount: number;
}
