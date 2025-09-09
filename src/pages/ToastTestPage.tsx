import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { showAddressRequestToast } from '@/modules/notification-popup/components/AddressRequestToast';
import NancyImage from '@/assets/nancy.png?url';

export default function ToastTestPage() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Handler functions
  const handleAccept = (id: string) => {
    console.log('Accepted:', id);
    // Remove the accepted request from the feed
    setRequests(prev => prev.filter(req => req.id !== id));
  };

  const handleReject = (id: string) => {
    console.log('Rejected:', id);
    // Remove the rejected request from the feed
    setRequests(prev => prev.filter(req => req.id !== id));
  };


  // Sample address requests data
  const [requests, setRequests] = useState([
    {
      id: "addr-1",
      requester: {
        name: "James Ruskin",
        avatar: NancyImage,
        location: "Atlanta, GA"
      },
      property: {
        address: "123 Peachtree Street NE",
        city: "Atlanta",
        state: "GA",
        zipCode: "30309"
      },
      timestamp: new Date().toISOString(),
      status: "pending" as const
    },
    {
      id: "addr-2",
      requester: {
        name: "Esther Howard",
        avatar: NancyImage,
        location: "Atlanta, GA"
      },
      property: {
        address: "456 Main Street",
        city: "Atlanta",
        state: "GA",
        zipCode: "30310"
      },
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 minutes ago
      status: "pending" as const
    },
    {
      id: "addr-3",
      requester: {
        name: "Michael Chen",
        avatar: NancyImage,
        location: "Atlanta, GA"
      },
      property: {
        address: "789 Oak Avenue",
        city: "Atlanta",
        state: "GA",
        zipCode: "30311"
      },
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago
      status: "pending" as const
    }
  ]);

 

  const testReactToastify = () => {
    // Show next notification in sequence (simulating backend)
    if (currentIndex < requests.length) {
      const request = requests[currentIndex];
      showAddressRequestToast({
        request,
        onAccept: handleAccept,
        onReject: handleReject
      });
      setCurrentIndex(prev => prev + 1);
    } else {
      console.log('All notifications shown');
    }
  };


  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Toast System Test</CardTitle>
          <CardDescription>
            Test react-toastify notification system with individual notifications
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex gap-4 justify-center">
            <Button onClick={testReactToastify} variant="outline" className="w-64">
              Show Next Notification
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
