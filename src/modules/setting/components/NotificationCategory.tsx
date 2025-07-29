import React, { useState, useEffect } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info, ChevronDown, Phone, MailIcon } from "lucide-react";

// --- TYPE DEFINITIONS ---

export interface FrequencyOption {
  value: string;
  label: string;
}

export interface Subcategory {
  id: string; // e.g., "general_thread_messages"
  label: string; // e.g., "General Thread messages"
}

export interface SubcategoryState {
  id: string;
  emailFrequency: string;
  smsFrequency: string;
}

export interface NotificationCategoryState {
  masterEmailFrequency: string;
  masterSmsFrequency: string;
  subcategories: SubcategoryState[];
}

export interface NotificationCategoryProps {
  categoryTitle: string;
  categoryDescription: string;
  subcategories: Subcategory[];
  emailFrequencyOptions: FrequencyOption[];
  smsFrequencyOptions: FrequencyOption[];
  initialState: NotificationCategoryState;
  onStateChange: (newState: NotificationCategoryState) => void;
}

const CUSTOM_OPTION_VALUE = "custom";

export const NotificationCategory: React.FC<NotificationCategoryProps> = ({
  categoryTitle,
  categoryDescription,
  subcategories,
  emailFrequencyOptions,
  smsFrequencyOptions,
  initialState,
  onStateChange,
}) => {
  const [currentState, setCurrentState] =
    useState<NotificationCategoryState>(initialState);

  // Sync with parent if the initial state changes externally
  useEffect(() => {
    setCurrentState(initialState);
  }, [initialState]);

  const getMasterFrequency = (
    type: "email" | "sms",
    subcategoryStates: SubcategoryState[],
  ): string => {
    if (!subcategoryStates || subcategoryStates.length === 0) return "off";
    const firstFrequency = subcategoryStates[0][`${type}Frequency`];
    const allSame = subcategoryStates.every(
      (sub) => sub[`${type}Frequency`] === firstFrequency,
    );
    return allSame ? firstFrequency : CUSTOM_OPTION_VALUE;
  };

  const handleMasterChange = (value: string, type: "email" | "sms") => {
    if (value === CUSTOM_OPTION_VALUE) return;

    const newSubcategories = currentState.subcategories.map((sub) => ({
      ...sub,
      [`${type}Frequency`]: value,
    }));

    const newState: NotificationCategoryState = {
      ...currentState,
      masterEmailFrequency:
        type === "email"
          ? value
          : getMasterFrequency("email", newSubcategories),
      masterSmsFrequency:
        type === "sms" ? value : getMasterFrequency("sms", newSubcategories),
      subcategories: newSubcategories,
    };

    setCurrentState(newState);
    onStateChange(newState);
  };

  const handleSubcategoryChange = (
    subcategoryId: string,
    value: string,
    type: "email" | "sms",
  ) => {
    const newSubcategories = currentState.subcategories.map((sub) =>
      sub.id === subcategoryId ? { ...sub, [`${type}Frequency`]: value } : sub,
    );

    const newState: NotificationCategoryState = {
      masterEmailFrequency: getMasterFrequency("email", newSubcategories),
      masterSmsFrequency: getMasterFrequency("sms", newSubcategories),
      subcategories: newSubcategories,
    };

    setCurrentState(newState);
    onStateChange(newState);
  };

  return (
    <TooltipProvider>
      <div className="border-border bg-card w-full overflow-hidden rounded-lg">
        <Accordion type="single" collapsible>
          <AccordionItem value="item-1" className="border-b-0">
            <AccordionTrigger className="flex w-full items-center border-y p-4 hover:no-underline data-[state=open]:border-b-0">
              <div className="flex w-full flex-col items-start gap-4 hover:no-underline data-[state=open]:border-b-0 lg:flex-row lg:items-center lg:justify-between">
                {/* Left Side: Title and Description */}
                <div className="flex w-full items-center text-left lg:flex-1/3">
                  <div className="w-full items-center space-y-2">
                    <div className="flex w-full items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-card-foreground text-base font-semibold">
                          {categoryTitle}
                        </span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="text-muted-foreground ml-1.5 h-4 w-4 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{categoryDescription}</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      <div className="text-primary flex items-center gap-2 self-end text-sm font-medium lg:ml-auto lg:hidden lg:self-auto lg:justify-self-end">
                        Configure
                        <Badge
                          variant="secondary"
                          className="bg-secondary text-secondary-foreground"
                        >
                          {subcategories.length}
                        </Badge>
                      </div>
                    </div>
                    <span className="text-muted-foreground hidden lg:block">
                      {categoryDescription}
                    </span>
                  </div>
                </div>
                {/* Right Side: Master Controls & Subcategory Toggle */}
                <div className="flex w-full items-center justify-between gap-4 lg:flex-1/3 lg:justify-start lg:gap-20 lg:pl-4">
                  <div className="flex w-full items-center gap-2 lg:w-fit">
                    <Phone className="size-6 lg:hidden" />
                    <Select
                      value={currentState.masterEmailFrequency}
                      onValueChange={(v) => handleMasterChange(v, "email")}
                    >
                      <SelectTrigger className="w-full lg:w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currentState.masterEmailFrequency ===
                          CUSTOM_OPTION_VALUE && (
                          <SelectItem value={CUSTOM_OPTION_VALUE}>
                            Custom
                          </SelectItem>
                        )}
                        {emailFrequencyOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex w-full items-center gap-2">
                    <MailIcon className="size-6 lg:hidden" />
                    <Select
                      value={currentState.masterSmsFrequency}
                      onValueChange={(v) => handleMasterChange(v, "sms")}
                    >
                      <SelectTrigger className="w-full lg:w-[120px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currentState.masterSmsFrequency ===
                          CUSTOM_OPTION_VALUE && (
                          <SelectItem value={CUSTOM_OPTION_VALUE}>
                            Custom
                          </SelectItem>
                        )}
                        {smsFrequencyOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="text-primary hidden items-center gap-2 self-end text-sm font-medium lg:ml-auto lg:flex lg:self-auto lg:justify-self-end">
                  Configure
                  <Badge
                    variant="secondary"
                    className="bg-secondary text-secondary-foreground"
                  >
                    {subcategories.length}
                  </Badge>
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="bg-card">
              <ul className="divide-y-2 px-4">
                {subcategories.map((subcategory) => {
                  const subState = currentState.subcategories.find(
                    (s) => s.id === subcategory.id,
                  );
                  if (!subState) return null;
                  return (
                    <li
                      key={subcategory.id}
                      className="bg-accent/40 flex flex-col items-start gap-4 p-4 lg:flex-row lg:items-center lg:justify-between lg:pl-6"
                    >
                      <span className="text-card-foreground w-full text-sm lg:flex-1/3">
                        {subcategory.label}
                      </span>
                      <div className="flex w-full items-center gap-4 lg:w-fit lg:flex-1/3 lg:gap-20">
                        <div className="flex w-full items-center gap-2 lg:w-fit">
                          <MailIcon className="size-6 lg:hidden" />
                          <Select
                            value={subState.emailFrequency}
                            onValueChange={(v) =>
                              handleSubcategoryChange(
                                subcategory.id,
                                v,
                                "email",
                              )
                            }
                          >
                            <SelectTrigger className="w-full lg:w-[120px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {emailFrequencyOptions.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex w-full items-center gap-2 lg:w-fit">
                          <Phone className="size-6 lg:hidden" />

                          <Select
                            value={subState.smsFrequency}
                            onValueChange={(v) =>
                              handleSubcategoryChange(subcategory.id, v, "sms")
                            }
                          >
                            <SelectTrigger className="w-full lg:w-[120px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {smsFrequencyOptions.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="hidden lg:block lg:w-[7rem]"></div>
                    </li>
                  );
                })}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </TooltipProvider>
  );
};
