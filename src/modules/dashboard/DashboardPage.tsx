import { useState } from 'react';
import { PropertyListings } from './components/PropertyListings';

// Mock data
const mockData = {
  propertyTabs: [
    { id: 'drafts', label: 'Drafts', count: 2, active: true },
    { id: 'shared', label: 'Shared', count: 1, active: false },
    { id: 'posted', label: 'Posted Properties', count: 3, active: false },
    { id: 'address-requests', label: 'Address Requests', count: 0, active: false },
    { id: 'offers', label: 'Offers', count: 0, active: false },
    { id: 'view-all', label: 'View All', count: 0, active: false }
  ],
  properties: [
    {
      id: '1',
      image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=300&fit=crop',
      price: 656000,
      paymentType: 'Cash' as const,
      address: '2972 Westheimer Rd, Santa Ana, Illinois 95495',
      beds: 2,
      baths: 3,
      sqft: 2230,
      sharedWith: ['John', 'Sarah', 'Mike', 'Lisa'],
      addedDate: 'Added 5 days ago'
    },
    {
      id: '2',
      image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=300&fit=crop',
      price: 656000,
      paymentType: 'Cash' as const,
      address: '2972 Westheimer Rd, Santa Ana, Illinois 95495',
      beds: 2,
      baths: 3,
      sqft: 2230,
      sharedWith: ['Alex', 'Emma', 'David', 'Sophie'],
      addedDate: 'Added 5 days ago'
    },
    {
      id: '3',
      image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=300&fit=crop',
      price: 656000,
      paymentType: 'Cash' as const,
      address: '2972 Westheimer Rd, Santa Ana, Illinois 95495',
      beds: 2,
      baths: 3,
      sqft: 2230,
      sharedWith: ['Chris', 'Maria', 'James', 'Anna'],
      addedDate: 'Added 5 days ago'
    },
    {
      id: '4',
      image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=300&fit=crop',
      price: 656000,
      paymentType: 'Cash' as const,
      address: '2972 Westheimer Rd, Santa Ana, Illinois 95495',
      beds: 2,
      baths: 3,
      sqft: 2230,
      sharedWith: ['Tom', 'Kate', 'Ryan', 'Nina'],
      addedDate: 'Added 5 days ago'
    }
  ]
};

export default function DashboardPage() {
  const [dashboardData] = useState(mockData);

  // Event handlers
  const handleTabChange = (tabId: string) => {
    console.log('Tab changed:', tabId);
  };

  const handleMoreOptions = (id: string) => {
    console.log('More options:', id);
  };

  const handleCreateFolder = () => {
    console.log('Create folder clicked');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-background rounded-lg">
      <div className="w-full space-y-8 ">
        {/* Top Boxes */}
        <div className="flex gap-4 w-full">
          {/* Left Box */}
          <div className="bg-white dark:bg-background rounded-lg flex-1 h-[652px]">
            {/* Content will go here */}
          </div>
          
          {/* Right Box */}
          <div className="bg-white dark:bg-background rounded-lg flex-1 h-[652px]">
            {/* Content will go here */}
          </div>
        </div>

        {/* Property Listings */}
        <PropertyListings
          tabs={dashboardData.propertyTabs}
          properties={dashboardData.properties}
          onTabChange={handleTabChange}
          onMoreOptions={handleMoreOptions}
          onCreateFolder={handleCreateFolder}
        />
      </div>
    </div>
  );
}
