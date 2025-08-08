import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
  cancelText?: string;
  confirmText?: string;
  trigger?: React.ReactNode;
  showTrigger?: boolean;
  variant?: 'default' | 'destructive';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  description = "Are you sure you want to proceed?",
  cancelText = "Cancel",
  confirmText = "Confirm",
  trigger,
  showTrigger = false,
  variant = 'default',
}) => {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const content = (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="sm:max-w-md bg-card">
        <AlertDialogHeader className="flex flex-row items-center justify-between">
          <AlertDialogTitle className="text-left font-semibold text-foreground">
            {title}
          </AlertDialogTitle>
          <button
            onClick={onClose}
            className="rounded-full p-1 hover:bg-gray-100 transition-colors"
          >
            <X className="h-4 w-4 text-foreground" />
          </button>
        </AlertDialogHeader>

        <div className="py-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>

        <AlertDialogFooter className="flex justify-end space-x-2">
          <AlertDialogCancel asChild>
            <Button
              variant="outline"
              className="bg-gray-100 text-foreground hover:bg-gray-200"
            >
              {cancelText}
            </Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              onClick={handleConfirm}
              className={
                variant === 'destructive'
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }
            >
              {confirmText}
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  if (showTrigger && trigger) {
    return (
      <AlertDialog open={isOpen} onOpenChange={onClose}>
        {trigger}
        <AlertDialogContent className="sm:max-w-md bg-card">
          <AlertDialogHeader className="flex flex-row items-center justify-between">
            <AlertDialogTitle className="text-left font-semibold text-foreground">
              {title}
            </AlertDialogTitle>
            <button
              onClick={onClose}
              className="rounded-full p-1 hover:bg-gray-100 transition-colors"
            >
              <X className="h-4 w-4 text-foreground" />
            </button>
          </AlertDialogHeader>

          <div className="py-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {description}
            </p>
          </div>

          <AlertDialogFooter className="flex justify-end space-x-2">
            <AlertDialogCancel asChild>
              <Button
                variant="outline"
                className="bg-gray-100 text-foreground hover:bg-gray-200"
              >
                {cancelText}
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                onClick={handleConfirm}
                className={
                  variant === 'destructive'
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-primary text-white hover:bg-primary/90'
                }
              >
                {confirmText}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return content;
};

export default ConfirmationModal;

/*
USAGE EXAMPLES:

1. Basic usage with controlled state:
```tsx
const [showConfirmModal, setShowConfirmModal] = useState(false);

const handleConfirm = () => {
  console.log('Action confirmed');
  // Handle confirmation logic here
};

<ConfirmationModal
  isOpen={showConfirmModal}
  onClose={() => setShowConfirmModal(false)}
  onConfirm={handleConfirm}
  title="Delete Message for you"
  description="This message will be deleted for you. Other chat members will still be able to see it."
  cancelText="Cancel"
  confirmText="Delete"
  variant="destructive"
/>
```

2. With custom trigger button:
```tsx
<ConfirmationModal
  isOpen={showConfirmModal}
  onClose={() => setShowConfirmModal(false)}
  onConfirm={handleConfirm}
  trigger={<Button variant="destructive">Delete Message</Button>}
  showTrigger={true}
  title="Delete Message for you"
  description="This message will be deleted for you. Other chat members will still be able to see it."
  variant="destructive"
/>
```

3. For different confirmation scenarios:
```tsx
// Leave group confirmation
<ConfirmationModal
  isOpen={showLeaveModal}
  onClose={() => setShowLeaveModal(false)}
  onConfirm={handleLeaveGroup}
  title="Leave Group"
  description="Are you sure you want to leave this group? You will no longer receive messages from this group."
  confirmText="Leave Group"
  variant="destructive"
/>

// Archive chat confirmation
<ConfirmationModal
  isOpen={showArchiveModal}
  onClose={() => setShowArchiveModal(false)}
  onConfirm={handleArchiveChat}
  title="Archive Chat"
  description="This chat will be moved to your archived chats. You can unarchive it anytime."
  confirmText="Archive"
  variant="default"
/>

// Block user confirmation
<ConfirmationModal
  isOpen={showBlockModal}
  onClose={() => setShowBlockModal(false)}
  onConfirm={handleBlockUser}
  title="Block User"
  description="This user will no longer be able to send you messages or see your online status."
  confirmText="Block"
  variant="destructive"
/>
```

4. For message deletion (as shown in the image):
```tsx
<ConfirmationModal
  isOpen={showDeleteModal}
  onClose={() => setShowDeleteModal(false)}
  onConfirm={handleDeleteMessage}
  title="Delete Message for you"
  description="This message will be deleted for you. Other chat members will still be able to see it."
  cancelText="Cancel"
  confirmText="Delete"
  variant="destructive"
/>
```
*/
  