import type { Thread } from '@/modules/messaging/components/MessageListItem';

export const sampleThread: Thread = {
  id: 'sample-thread-1',
  avatars: [
    'https://randomuser.me/api/portraits/men/32.jpg',
    'https://randomuser.me/api/portraits/women/44.jpg',
  ],
  names: 'Sample Message',
  badgeIcon: '',
  lastMessage: 'I agree with this!',
  lastMessageStatus: 'sent',
  time: '10:06 AM',
  unreadCount: 0,
  messages: [
    {
      id: '1',
      senderId: 'me',
      content: 'Hello, this is a simple message!',
      time: '10:00 AM',
      status: 'sent',
    },
    {
      id: '2',
      senderId: 'me',
      content: 'This message was edited.',
      time: '10:01 AM',
      status: 'sent',
      editedAt: '10:02 AM',
    },
    {
      id: '3',
      senderId: 'user2',
      content: '',
      time: '10:02 AM',
      isDeleted: true,
      status: 'sent',
    },
    {
      id: '4',
      senderId: 'system',
      content: 'User2 joined the chat.',
      time: '10:03 AM',
      isSystem: true,
    },
    // Message from another person (user2) with multiple image attachments
    {
      id: '5',
      senderId: 'user2',
      content: 'Here are some vacation photos!',
      time: '10:04 AM',
      status: 'delivered',
      attachments: [
        {
          id: 'img1',
          type: 'image',
          url: 'https://placekitten.com/300/200',
          name: 'beach.jpg',
        },
        {
          id: 'img2',
          type: 'image',
          url: 'https://placekitten.com/301/200',
          name: 'mountain.jpg',
        },
        {
          id: 'img3',
          type: 'image',
          url: 'https://placekitten.com/302/200',
          name: 'city.jpg',
        },
      ],
    },
    // Message from me with a file attachment
    {
      id: '6',
      senderId: 'me',
      content: 'Here is the document.',
      time: '10:05 AM',
      status: 'read',
      attachments: [
        {
          id: 'a2',
          type: 'file',
          url: 'https://example.com/file.pdf',
          name: 'file.pdf',
          size: 102400,
          extension: 'pdf',
        },
      ],
    },
    // Message from another person (user2) replying to a previous message
    {
      id: '7',
      senderId: 'user2',
      content: 'I agree with this!',
      time: '10:06 AM',
      status: 'sent',
      isReply: true,
      replyTo: {
        id: '1',
        senderId: 'me',
        content: 'Hello, this is a simple message!',
        time: '10:00 AM',
        status: 'sent',
      },
    },
    // Message from another person (user2) with no attachments
    {
      id: '8',
      senderId: 'user2',
      content: 'Thanks for sharing!',
      time: '10:07 AM',
      status: 'delivered',
    },
    // Message from me with multiple image attachments
    {
      id: '9',
      senderId: 'me',
      content: 'Here are some images as well.',
      time: '10:08 AM',
      status: 'sent',
      attachments: [
        {
          id: 'img4',
          type: 'image',
          url: 'https://placekitten.com/303/200',
          name: 'forest.jpg',
        },
        {
          id: 'img5',
          type: 'image',
          url: 'https://placekitten.com/304/200',
          name: 'lake.jpg',
        },
      ],
    },
  ],
};