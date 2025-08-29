import React, { useState } from 'react';
import type { PropertyOffersData } from './types';
import PropertyOffersCard from './components/PropertyOffersCard';

const mockData: PropertyOffersData[] = [
  {
    property: {
      id: '1',
      address: '4517 Washington Ave.',
      city: 'Manchester',
      state: 'Kentucky',
      zipCode: '39495',
      price: '$219,000',
      image: '/src/assets/all-offers.jpg',
      status: 'published',
      offers: [
        {
          id: '1-1',
          buyer: {
            id: 'buyer-1',
            name: 'John Smith',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Manchester, KY',
            role: 'Acquisitions',
            connectionDegree: '1st'
          },
          offerPrice: '$215,000',
          timestamp: '2 hours ago',
          status: 'pending',
          message: 'Interested in this property. Looking for a quick close.'
        },
        {
          id: '1-3',
          buyer: {
            id: 'buyer-3',
            name: 'Curl Murphy',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Manchester, KY',
            role: 'Acquisitions',
            connectionDegree: '1st'
          },
          offerPrice: '$215,000',
          timestamp: '2 hours ago',
          status: 'pending',
          message: 'Interested in this property. Looking for a quick close.'
        },
        {
          id: '1-4',
          buyer: {
            id: 'buyer-4',
            name: 'Alfred Smith',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Manchester, KY',
            role: 'Acquisitions',
            connectionDegree: '1st' as const
          },
          offerPrice: '$215,000',
          timestamp: '2 hours ago',
          status: 'pending' as const,
          message: 'Interested in this property. Looking for a quick close.'
        },
        {
          id: '1-2',
          buyer: {
            id: 'buyer-2',
            name: 'Sarah Johnson',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Louisville, KY',
            role: 'Acquisitions',
            connectionDegree: '2nd'
          },
          offerPrice: '$210,000',
          timestamp: '1 day ago',
          status: 'countered',
          message: 'Cash offer, can close within 2 weeks.'
        },
          {
            id: '1-6',
            buyer: {
              id: 'buyer-9',
              name: 'Michael Brown',
              avatar: '/src/assets/profile-1.jpg',
              location: 'Manchester, KY',
              role: 'Acquisitions',
              connectionDegree: '3rd' as const
            },
            offerPrice: '$200,000',
            timestamp: '1 day ago',
            status: 'declined' as const,
            message: 'Offer below market value.'
          }
      ]
    },
    offersSummary: { pending: 2, countered: 2, declined: 1, accepted: 0 },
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
      image: '/src/assets/all-offers.jpg',
      status: 'published',
      offers: [
        {
          id: '2-1',
          buyer: {
            id: 'buyer-3',
            name: 'Mike Davis',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Lexington, KY',
            role: 'Acquisitions',
            connectionDegree: '1st'
          },
          offerPrice: '$180,000',
          timestamp: '3 hours ago',
          status: 'pending',
          message: 'Great location, perfect for my family.'
        },
        {
          id: '2-2',
          buyer: {
            id: 'buyer-5',
            name: 'Ronald Richards',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Lexington, KY',
            role: 'Acquisitions',
            connectionDegree: '2nd'
          },
          offerPrice: '$175,000',
          timestamp: '1 day ago',
          status: 'countered',
          message: 'Looking for investment opportunity.'
        },
        {
          id: '2-3',
          buyer: {
            id: 'buyer-6',
            name: 'Jennifer Wilson',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Lexington, KY',
            role: 'Acquisitions',
            connectionDegree: '1st'
          },
          offerPrice: '$182,000',
          timestamp: '5 hours ago',
          status: 'pending',
          message: 'Interested in this property.'
        },
        {
          id: '2-4',
          buyer: {
            id: 'buyer-7',
            name: 'David Brown',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Lexington, KY',
            role: 'Acquisitions',
            connectionDegree: '3rd'
          },
          offerPrice: '$178,000',
          timestamp: '2 days ago',
          status: 'declined',
          message: 'Offer below asking price.'
        }
      ]
    },
    offersSummary: { pending: 2, countered: 1, declined: 1, accepted: 0 },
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
      image: '/src/assets/all-offers.jpg',
      status: 'published',
      offers: [
        {
          id: '3-1',
          buyer: {
            id: 'buyer-4',
            name: 'Lisa Wilson',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Bowling Green, KY',
            role: 'Acquisitions',
            connectionDegree: '3rd'
          },
          offerPrice: '$235,000',
          timestamp: '5 hours ago',
          status: 'declined',
          message: 'Investment property, looking for rental income.'
        }
      ]
    },
    offersSummary: { pending: 0, countered: 0, declined: 1, accepted: 0 },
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
      image: '/src/assets/all-offers.jpg',
      status: 'published',
      offers: [
        {
          id: '4-1',
          buyer: {
            id: 'buyer-5',
            name: 'Robert Brown',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Paducah, KY',
            role: 'Buyer',
            connectionDegree: '1st'
          },
          offerPrice: '$190,000',
          timestamp: '1 hour ago',
          status: 'pending',
          message: 'Love the neighborhood, ready to move in.'
        }
      ]
    },
    offersSummary: { pending: 1, countered: 0, declined: 0, accepted: 0 },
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
      image: '/src/assets/all-offers.jpg',
      status: 'published',
      offers: [
        {
          id: '5-1',
          buyer: {
            id: 'buyer-6',
            name: 'Carl Murphy',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Lansing, MI',
            role: 'Acquisitions',
            connectionDegree: '2nd'
          },
          offerPrice: '$250,000',
          timestamp: '5 days ago',
          status: 'countered',
          message: 'Interested in this property for investment purposes.'
        }
      ]
    },
    offersSummary: { pending: 0, countered: 1, declined: 0, accepted: 0 },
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
      image: '/src/assets/all-offers.jpg',
      status: 'published',
      offers: [
        {
          id: '6-1',
          buyer: {
            id: 'buyer-7',
            name: 'Alfred Smith',
            avatar: '/src/assets/profile-1.jpg',
            location: 'Lansing, MI',
            role: 'Acquisitions',
            connectionDegree: '2nd'
          },
          offerPrice: '$190,000',
          timestamp: 'June 12, 25',
          status: 'declined',
          message: 'Looking for a quick purchase.'
        }
      ]
    },
    offersSummary: { pending: 0, countered: 0, declined: 1, accepted: 0 },
    isExpanded: false
  }
];

export default function OffersManagementPage() {
  const [propertiesData, setPropertiesData] = useState<PropertyOffersData[]>(mockData);

  const handleAccept = (offerId: string) => {
    console.log('Accept offer:', offerId);
    // TODO: Implement accept logic
  };

  const handleCounter = (offerId: string) => {
    console.log('Counter offer:', offerId);
    // TODO: Implement counter logic
  };

  const handleDecline = (offerId: string) => {
    console.log('Decline offer:', offerId);
    // TODO: Implement decline logic
  };

  const handleCopy = (offerId: string) => {
    console.log('Copy offer:', offerId);
    // TODO: Implement copy logic
  };

  const handleMore = (offerId: string) => {
    console.log('More options for offer:', offerId);
    // TODO: Implement more options logic
  };

  return (
    <div className="min-h-screen bg-white dark:bg-background font-['Poppins'] w-full lg:px-0">
      <div className="max-w-none mx-auto space-y-6">
        {mockData.map((propertyData) => (
          <PropertyOffersCard
            key={propertyData.property.id}
            data={propertyData}
            onAccept={(offerId) => console.log('Accept offer:', offerId)}
            onCounter={(offerId) => console.log('Counter offer:', offerId)}
            onDecline={(offerId) => console.log('Decline offer:', offerId)}
            onCopy={(offerId) => console.log('Copy offer:', offerId)}
            onMore={(offerId) => console.log('More options for offer:', offerId)}
          />
        ))}
      </div>
    </div>
  );
}
