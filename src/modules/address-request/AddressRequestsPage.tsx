import React, { useState } from 'react';
import type { PropertyAddressRequestsData } from './types';
import PropertyAddressRequestsCard from './components/PropertyAddressRequestsCard';
import AllOffersImage from '@/assets/all-offers.jpg';
import Profile1Image from '@/assets/profile-1.jpg';

const mockData: PropertyAddressRequestsData[] = [
  {
    property: {
      id: '1',
      address: '4517 Washington Ave.',
      city: 'Manchester',
      state: 'Kentucky',
      zipCode: '39495',
      price: '$219,000',
      image: AllOffersImage,
      status: 'published',
      addressRequests: [
        {
          id: '1-1',
          requester: {
            id: 'requester-1',
            name: 'John Smith',
            avatar: Profile1Image,
            location: 'Manchester, KY',
            role: 'Acquisitions',
            connectionDegree: '1st'
          },
          requestPrice: '$215,000',
          timestamp: '33 minutes ago',
          status: 'pending',
          message: 'Interested in this property. Looking for a quick close.'
        },
        {
          id: '1-3',
          requester: {
            id: 'requester-3',
            name: 'Curl Murphy',
            avatar: Profile1Image,
            location: 'Manchester, KY',
            role: 'Acquisitions',
            connectionDegree: '1st'
          },
          requestPrice: '$215,000',
          timestamp: '3 hours ago',
          status: 'pending',
          message: 'Interested in this property. Looking for a quick close.'
        },
        {
          id: '1-4',
          requester: {
            id: 'requester-4',
            name: 'Alfred Smith',
            avatar: Profile1Image,
            location: 'Manchester, KY',
            role: 'Acquisitions',
            connectionDegree: '1st' as const
          },
          requestPrice: '$215,000',
          timestamp: 'Yesterday',
          status: 'accepted',
          message: 'Interested in this property. Looking for a quick close.'
        },
        {
          id: '1-2',
          requester: {
            id: 'requester-2',
            name: 'Sarah Johnson',
            avatar: Profile1Image,
            location: 'Louisville, KY',
            role: 'Acquisitions',
            connectionDegree: '2nd'
          },
          requestPrice: '$210,000',
          timestamp: '5 days ago',
          status: 'accepted',
          message: 'Cash offer, can close within 2 weeks.'
        },
          {
            id: '1-6',
            requester: {
              id: 'requester-9',
              name: 'Michael Brown',
              avatar: Profile1Image,
              location: 'Manchester, KY',
              role: 'Acquisitions',
              connectionDegree: '3rd' as const
            },
            requestPrice: '$200,000',
            timestamp: 'June 18, 2025',
            status: 'declined' as const,
            message: 'Request below market value.'
          }
      ]
    },
    addressRequestsSummary: { pending: 2, accepted: 2, declined: 1, completed: 0 },
    isExpanded: true
  },
  {
    property: {
      id: '2',
      address: '1234 Oak Street',
      city: 'Lexington',
      state: 'Kentucky',
      zipCode: '40502',
      price: '$185,000',
      image: AllOffersImage,
      status: 'published',
      addressRequests: [
        {
          id: '2-1',
          requester: {
            id: 'requester-3',
            name: 'Mike Davis',
            avatar: Profile1Image,
            location: 'Lexington, KY',
            role: 'Acquisitions',
            connectionDegree: '1st'
          },
          requestPrice: '$180,000',
          timestamp: '3 hours ago',
          status: 'pending',
          message: 'Great location, perfect for my family.'
        },
        {
          id: '2-2',
          requester: {
            id: 'requester-5',
            name: 'Ronald Richards',
            avatar: Profile1Image,
            location: 'Lexington, KY',
            role: 'Acquisitions',
            connectionDegree: '2nd'
          },
          requestPrice: '$175,000',
          timestamp: '1 day ago',
          status: 'accepted',
          message: 'Looking for investment opportunity.'
        },
        {
          id: '2-3',
          requester: {
            id: 'requester-6',
            name: 'Jennifer Wilson',
            avatar: Profile1Image,
            location: 'Lexington, KY',
            role: 'Acquisitions',
            connectionDegree: '1st'
          },
          requestPrice: '$182,000',
          timestamp: '5 hours ago',
          status: 'pending',
          message: 'Interested in this property.'
        },
        {
          id: '2-4',
          requester: {
            id: 'requester-7',
            name: 'David Brown',
            avatar: Profile1Image,
            location: 'Lexington, KY',
            role: 'Acquisitions',
            connectionDegree: '3rd'
          },
          requestPrice: '$178,000',
          timestamp: '2 days ago',
          status: 'declined',
          message: 'Request below asking price.'
        }
      ]
    },
    addressRequestsSummary: { pending: 2, accepted: 1, declined: 1, completed: 0 },
    isExpanded: false
  },
  {
    property: {
      id: '3',
      address: '5678 Pine Avenue',
      city: 'Bowling Green',
      state: 'Kentucky',
      zipCode: '42101',
      price: '$245,000',
      image: AllOffersImage,
      status: 'published',
      addressRequests: [
        {
          id: '3-1',
          requester: {
            id: 'requester-4',
            name: 'Lisa Wilson',
            avatar: Profile1Image,
            location: 'Bowling Green, KY',
            role: 'Acquisitions',
            connectionDegree: '3rd'
          },
          requestPrice: '$235,000',
          timestamp: '5 hours ago',
          status: 'declined',
          message: 'Investment property, looking for rental income.'
        }
      ]
    },
    addressRequestsSummary: { pending: 0, accepted: 0, declined: 1, completed: 0 },
    isExpanded: false
  },
  {
    property: {
      id: '4',
      address: '9012 Maple Drive',
      city: 'Paducah',
      state: 'Kentucky',
      zipCode: '42001',
      price: '$195,000',
      image: AllOffersImage,
      status: 'published',
      addressRequests: [
        {
          id: '4-1',
          requester: {
            id: 'requester-5',
            name: 'Robert Brown',
            avatar: Profile1Image,
            location: 'Paducah, KY',
            role: 'Buyer',
            connectionDegree: '1st'
          },
          requestPrice: '$190,000',
          timestamp: '1 hour ago',
          status: 'pending',
          message: 'Love the neighborhood, ready to move in.'
        }
      ]
    },
    addressRequestsSummary: { pending: 1, accepted: 0, declined: 0, completed: 0 },
    isExpanded: false
  },
  {
    property: {
      id: '5',
      address: '3456 Elm Street',
      city: 'Lansing',
      state: 'Michigan',
      zipCode: '48910',
      price: '$250,000',
      image: AllOffersImage,
      status: 'published',
      addressRequests: [
        {
          id: '5-1',
          requester: {
            id: 'requester-6',
            name: 'Carl Murphy',
            avatar: Profile1Image,
            location: 'Lansing, MI',
            role: 'Acquisitions',
            connectionDegree: '2nd'
          },
          requestPrice: '$250,000',
          timestamp: '5 days ago',
          status: 'accepted',
          message: 'Interested in this property for investment purposes.'
        }
      ]
    },
    addressRequestsSummary: { pending: 0, accepted: 1, declined: 0, completed: 0 },
    isExpanded: false
  },
  {
    property: {
      id: '6',
      address: '7890 Oak Lane',
      city: 'Lansing',
      state: 'Michigan',
      zipCode: '48912',
      price: '$190,000',
      image: AllOffersImage,
      status: 'published',
      addressRequests: [
        {
          id: '6-1',
          requester: {
            id: 'requester-7',
            name: 'Alfred Smith',
            avatar: Profile1Image,
            location: 'Lansing, MI',
            role: 'Acquisitions',
            connectionDegree: '2nd'
          },
          requestPrice: '$190,000',
          timestamp: 'June 12, 25',
          status: 'declined',
          message: 'Looking for a quick purchase.'
        }
      ]
    },
    addressRequestsSummary: { pending: 0, accepted: 0, declined: 1, completed: 0 },
    isExpanded: false
  }
];

export default function AddressRequestsPage() {
  const [propertiesData, setPropertiesData] = useState<PropertyAddressRequestsData[]>(mockData);

  const handleAccept = (requestId: string) => {
    console.log('Accept request:', requestId);
    // TODO: Implement accept logic
  };

  const handleDecline = (requestId: string) => {
    console.log('Decline request:', requestId);
    // TODO: Implement decline logic
  };

  const handleCopy = (requestId: string) => {
    console.log('Copy request:', requestId);
    // TODO: Implement copy logic
  };

  const handleMore = (requestId: string) => {
    console.log('More options for request:', requestId);
    // TODO: Implement more options logic
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background font-['Poppins'] w-full lg:px-0">
      <div className="max-w-none mx-auto space-y-6">
        {mockData.map((propertyData) => (
          <PropertyAddressRequestsCard
            key={propertyData.property.id}
            data={propertyData}
            onAccept={(requestId) => console.log('Accept request:', requestId)}
            onDecline={(requestId) => console.log('Decline request:', requestId)}
            onCopy={(requestId) => console.log('Copy request:', requestId)}
            onMore={(requestId) => console.log('More options for request:', requestId)}
          />
        ))}
      </div>
    </div>
  );
}

