import React, { useState } from 'react';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';

export type DeletionScope = 'for_me' | 'for_everyone';

interface DeletionChoiceComponentProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (scope: DeletionScope) => void;
  title?: string;
  description?: string;
  cancelText?: string;
  confirmText?: string;
  trigger?: React.ReactNode;
  showTrigger?: boolean;
}

const DeletionChoiceComponent: React.FC<DeletionChoiceComponentProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Delete Message",
  description,
  cancelText = "Cancel",
  confirmText = "Delete",
  trigger,
  showTrigger = false,
}) => {
  const [deletionScope, setDeletionScope] = useState<DeletionScope>('for_me');

  const handleConfirm = () => {
    onConfirm(deletionScope);
    onClose();
  };

  const handleClose = () => {
    setDeletionScope('for_me'); // Reset to default
    onClose();
  };

  const content = (
    <AlertDialog open={isOpen} onOpenChange={handleClose}>
      <AlertDialogContent className="sm:max-w-md bg-card">
        <AlertDialogHeader className="flex flex-row items-center justify-between">
          <AlertDialogTitle className="text-left font-semibold text-foreground">
            {title}
          </AlertDialogTitle>
          <button
            onClick={handleClose}
            className="rounded-full p-1 hover:bg-gray-100 transition-colors"
          >
            <X className="h-4 w-4 text-foreground" />
          </button>
        </AlertDialogHeader>

        <div className="py-4">
          <RadioGroup
            value={deletionScope}
            onValueChange={(value) => setDeletionScope(value as DeletionScope)}
            className="space-y-4"
          >
            <div className="flex items-start space-x-3">
              <RadioGroupItem
                value="for_me"
                id="for_me"
                className="mt-1"
              />
              <div className="flex-1">
                <Label
                  htmlFor="for_me"
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  Delete for me
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  This message will be deleted for you. Others in the chat will still be able to see it.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <RadioGroupItem
                value="for_everyone"
                id="for_everyone"
                className="mt-1"
              />
              <div className="flex-1">
                <Label
                  htmlFor="for_everyone"
                  className="text-sm font-medium text-foreground cursor-pointer"
                >
                  Delete for everyone
                </Label>
                <p className="text-xs text-muted-foreground mt-1">
                  This message will be deleted for everyone in the chat. Others may have seen or forwarded it. Deleted messages can still be included in reports.
                </p>
              </div>
            </div>
          </RadioGroup>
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
              className="bg-primary text-white hover:bg-primary/90"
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
      <AlertDialog open={isOpen} onOpenChange={handleClose}>
        {trigger}
        <AlertDialogContent className="sm:max-w-md bg-card">
          <AlertDialogHeader className="flex flex-row items-center justify-between">
            <AlertDialogTitle className="text-left font-semibold text-foreground">
              {title}
            </AlertDialogTitle>
            <button
              onClick={handleClose}
              className="rounded-full p-1 hover:bg-gray-100 transition-colors"
            >
              <X className="h-4 w-4 text-foreground" />
            </button>
          </AlertDialogHeader>

          <div className="py-4">
            <RadioGroup
              value={deletionScope}
              onValueChange={(value) => setDeletionScope(value as DeletionScope)}
              className="space-y-4"
            >
              <div className="flex items-start space-x-3">
                <RadioGroupItem
                  value="for_me"
                  id="for_me"
                  className="mt-1"
                />
                <div className="flex-1">
                  <Label
                    htmlFor="for_me"
                    className="text-sm font-medium text-foreground cursor-pointer"
                  >
                    Delete for me
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    This message will be deleted for you. Others in the chat will still be able to see it.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <RadioGroupItem
                  value="for_everyone"
                  id="for_everyone"
                  className="mt-1"
                />
                <div className="flex-1">
                  <Label
                    htmlFor="for_everyone"
                    className="text-sm font-medium text-foreground cursor-pointer"
                  >
                    Delete for everyone
                  </Label>
                    <p className="text-xs text-muted-foreground mt-1">
                    This message will be deleted for everyone in the chat. Others may have seen or forwarded it. Deleted messages can still be included in reports.
                  </p>
                </div>
              </div>
            </RadioGroup>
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
                className="bg-primary text-white hover:bg-primary/90"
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

export default DeletionChoiceComponent;

/*
USAGE EXAMPLES:

1. Basic usage with controlled state:
```tsx
const [showDeleteModal, setShowDeleteModal] = useState(false);

const handleDeleteConfirm = (scope: DeletionScope) => {
  console.log('Deleting with scope:', scope);
  // Handle deletion logic here
};

<DeletionChoiceComponent
  isOpen={showDeleteModal}
  onClose={() => setShowDeleteModal(false)}
  onConfirm={handleDeleteConfirm}
  title="Delete Message"
  cancelText="Cancel"
  confirmText="Delete"
/>
```

2. With custom trigger button:
```tsx
<DeletionChoiceComponent
  isOpen={showDeleteModal}
  onClose={() => setShowDeleteModal(false)}
  onConfirm={handleDeleteConfirm}
  trigger={<Button variant="destructive">Delete Message</Button>}
  showTrigger={true}
/>
```

3. For different content types:
```tsx
<DeletionChoiceComponent
  isOpen={showDeleteModal}
  onClose={() => setShowDeleteModal(false)}
  onConfirm={handleDeleteConfirm}
  title="Delete Post"
  cancelText="Keep"
  confirmText="Delete Post"
/>
```

4. For group chat messages:
```tsx
<DeletionChoiceComponent
  isOpen={showDeleteModal}
  onClose={() => setShowDeleteModal(false)}
  onConfirm={handleDeleteConfirm}
  title="Delete Group Message"
  cancelText="Cancel"
  confirmText="Delete"
/>
```
*/
  