import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import NancyImage from '@/assets/nancy.png?url';

interface AddressRequestData {
  id: string;
  requester: {
    name: string;
    avatar?: string;
    location: string;
  };
  property: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
  timestamp: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface AddressRequestItemProps {
  request: AddressRequestData;
  onAccept?: (requestId: string) => void;
  onReject?: (requestId: string) => void;
  onDismiss?: () => void;
  className?: string;
}

const formatTimestamp = (timestamp: string) => {
  const now = new Date();
  const requestTime = new Date(timestamp);
  const diffInMinutes = Math.floor((now.getTime() - requestTime.getTime()) / (1000 * 60));
  
  if (diffInMinutes < 1) return 'Just Now';
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
  return `${Math.floor(diffInMinutes / 1440)}d ago`;
};

export function AddressRequestItem({
  request,
  onAccept,
  onReject,
  onDismiss,
  className
}: AddressRequestItemProps) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        const newProgress = Math.max(prev - 0.5, 0);
        if (newProgress <= 0) {
          clearInterval(timer);
          onDismiss?.();
        }
        return newProgress;
      });
    }, 50);

    return () => clearInterval(timer);
  }, [onDismiss]);

  const fullAddress = `${request.property.address}, ${request.property.city}, ${request.property.state} ${request.property.zipCode}`;

  return (
    <div className={cn(
      "relative bg-card shadow-sm w-full max-w-[500px] min-h-[148px] rounded-l-lg border border-border px-4 py-4 flex items-start gap-3",
      className
    )}>
      {/* Progress bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-muted rounded-t-lg overflow-hidden">
        <div 
          className="h-full bg-blue-500 transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Profile Image */}
      <div className="flex-shrink-0 overflow-hidden w-[50px] h-[50px] rounded-md">
        <img 
          src={request.requester.avatar || NancyImage} 
          alt={request.requester.name}
          className="w-full h-full object-cover rounded-md"
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        {/* Request text */}
        <p className="text-sm text-foreground m-0 leading-[1.4]">
          <span className="font-semibold">{request.requester.name}</span> submitted a request regarding the address at{" "}
          <span className="font-semibold">{fullAddress}</span>
        </p>

        {/* Timestamp and category */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground m-0">
          <span>{formatTimestamp(request.timestamp)}</span>
          <span>•</span>
          <span>Address Request</span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-2">
          <Button
            onClick={() => {
              onAccept?.(request.id);
            }}
            className="w-[100px] h-[30px] rounded-lg border border-[#34C759] bg-transparent text-[#34C759] text-xs font-medium flex items-center justify-center cursor-pointer transition-all duration-200 ease-in-out hover:bg-[#34C759] hover:text-white py-2 px-4"
          >
            Accept
          </Button>
          <Button
            onClick={() => {
              onReject?.(request.id);
            }}
            className="w-[100px] h-[30px] rounded-lg border border-[#F34050] bg-transparent text-[#F34050] text-xs font-medium flex items-center justify-center cursor-pointer transition-all duration-200 ease-in-out hover:bg-[#F34050] hover:text-white py-2 px-4"
          >
            Reject
          </Button>
        </div>
      </div>

      {/* X dismiss button */}
      <div className="flex-shrink-0 mt-1">
        <button
          onClick={onDismiss}
          className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors bg-none border-none cursor-pointer p-0"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
