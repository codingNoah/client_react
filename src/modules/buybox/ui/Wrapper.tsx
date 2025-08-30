import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetClose,
} from "@/components/ui/sheet";
import { BuyBoxHeader } from "./Header";
import { BuyerForm } from "./Contact";
import { BuyboxLocation } from "./Location";
import { useState } from "react";
import { BuyBoxCriteria } from "./BuyboxCriteria";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

export function BuyboxWrapper() {
  const [currentStep, setCurrentStep] = useState(1);
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Buy Box</Button>
      </SheetTrigger>
      <SheetContent className="bg-card w-full min-w-screen md:min-w-xl [&>button]:hidden">
        <SheetHeader>
          <BuyBoxHeader />
        </SheetHeader>
        <ScrollArea className="max-h-[calc(100dvh-14.4rem)] sm:max-h-[calc(100dvh-16.4rem)]">
          <div className="px-4">
            {currentStep === 1 ? (
              <BuyerForm />
            ) : currentStep === 2 ? (
              <BuyboxLocation />
            ) : (
              <BuyBoxCriteria />
            )}
          </div>
        </ScrollArea>
        <SheetFooter>
          <div className="flex items-center justify-between">
            <Button
              onClick={() => setCurrentStep((prev) => Math.max(prev - 1, 1))}
              className={cn("mr-2", {
                "cursor-not-allowed opacity-50": currentStep === 1,
              })}
              disabled={currentStep === 1}
            >
              Previous
            </Button>
            <div className="flex justify-end gap-2">
              <SheetClose asChild>
                <Button variant="outline">Close</Button>
              </SheetClose>
              <Button
                onClick={() => setCurrentStep((prev) => Math.min(prev + 1, 3))}
              >
                {currentStep === 3 ? "Submit" : "Next"}
              </Button>
            </div>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
