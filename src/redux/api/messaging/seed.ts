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
  time: 1718062320000,
  unreadCount: 0,
  type: 'general',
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
      content: 'This message was edited now and then so dont get confused with changes in its conentent please.',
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
          url: 'https://picsum.photos/300/200',
          name: 'beach.jpg',
        },
        {
          id: 'img2',
          type: 'image',
          url: 'https://picsum.photos/301/200',
          name: 'mountain.jpg',
        },
        {
          id: 'img3',
          type: 'image',
          url: 'https://picsum.photos/302/200',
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
      editedAt: "dkd",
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
          url: 'https://picsum.photos/303/200',
          name: 'forest.jpg',
        },
        {
          id: 'img5',
          type: 'image',
          url: 'https://picsum.photos/304/200',
          name: 'lake.jpg',
        },
      ],
    },
    // Add sample messages for image attachment grid testing
    {
      id: '10',
      senderId: 'me',
      content: '',
      time: '10:10 AM',
      status: 'sent',
      attachments: [
        {
          id: 'img10',
          type: 'image',
          url: 'https://picsum.photos/400/200',
          name: 'one.jpg',
        },
      ],
    },
    {
      id: '11',
      senderId: 'user2',
      content: '',
      time: '10:11 AM',
      status: 'sent',
      attachments: [
        {
          id: 'img11a',
          type: 'image',
          url: 'https://picsum.photos/401/200',
          name: 'two-1.jpg',
        },
        {
          id: 'img11b',
          type: 'image',
          url: 'https://picsum.photos/402/200',
          name: 'two-2.jpg',
        },
      ],
    },
    {
      id: '12',
      senderId: 'me',
      content: '',
      time: '10:12 AM',
      status: 'sent',
      attachments: [
        {
          id: 'img12a',
          type: 'image',
          url: 'https://picsum.photos/403/200',
          name: 'three-1.jpg',
        },
        {
          id: 'img12b',
          type: 'image',
          url: 'https://picsum.photos/404/200',
          name: 'three-2.jpg',
        },
        {
          id: 'img12c',
          type: 'image',
          url: 'https://picsum.photos/405/200',
          name: 'three-3.jpg',
        },
      ],
    },
    {
      id: '13',
      senderId: 'user2',
      content: '',
      time: '10:13 AM',
      status: 'sent',
      attachments: [
        {
          id: 'img13a',
          type: 'image',
          url: 'https://picsum.photos/406/200',
          name: 'four-1.jpg',
        },
        {
          id: 'img13b',
          type: 'image',
          url: 'https://picsum.photos/407/200',
          name: 'four-2.jpg',
        },
        {
          id: 'img13c',
          type: 'image',
          url: 'https://picsum.photos/408/200',
          name: 'four-3.jpg',
        },
        {
          id: 'img13d',
          type: 'image',
          url: 'https://picsum.photos/409/200',
          name: 'four-4.jpg',
        },
      ],
    },
    {
      id: '14',
      senderId: 'me',
      content: '',
      time: '10:14 AM',
      status: 'sent',
      attachments: [
        {
          id: 'img14a',
          type: 'image',
          url: 'https://picsum.photos/410/200',
          name: 'five-1.jpg',
        },
        {
          id: 'img14b',
          type: 'image',
          url: 'https://picsum.photos/411/200',
          name: 'five-2.jpg',
        },
        {
          id: 'img14c',
          type: 'image',
          url: 'https://picsum.photos/412/200',
          name: 'five-3.jpg',
        },
        {
          id: 'img14d',
          type: 'image',
          url: 'https://picsum.photos/413/200',
          name: 'five-4.jpg',
        },
        {
          id: 'img14e',
          type: 'image',
          url: 'https://picsum.photos/414/200',
          name: 'five-5.jpg',
        },
      ],
    },
  ],
};