import { toast } from 'react-toastify';
import { AddressRequestItem } from './AddressRequestItem';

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

interface AddressRequestToastProps {
  request: AddressRequestData;
  onAccept?: (requestId: string) => void;
  onReject?: (requestId: string) => void;
}

export const showAddressRequestToast = ({
  request,
  onAccept,
  onReject
}: AddressRequestToastProps) => {
  const toastId = toast(
    ({ closeToast }: { closeToast: () => void }) => (
      <AddressRequestItem
        request={request}
        onAccept={(id) => {
          onAccept?.(id);
          closeToast();
        }}
        onReject={(id) => {
          onReject?.(id);
          closeToast();
        }}
        onDismiss={closeToast}
      />
    ),
    {
      position: "top-right",
      autoClose: false, // Don't auto-close since we have our own progress bar
      hideProgressBar: true,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: false,
      closeButton: false, // We have our own close button
      className: "!p-0 !bg-transparent !shadow-none !w-auto !max-w-none", // Remove default styling and width constraints
      toastId: request.id, // Use request ID to prevent duplicates
    }
  );

  return toastId;
};
