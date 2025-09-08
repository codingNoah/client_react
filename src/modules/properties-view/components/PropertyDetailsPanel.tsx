import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { Share, MessageCircle, Users, ChevronDown, ChevronRight } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface PropertyThread {
  id: string;
  participants: string[];
  message: string;
  timestamp: string;
  avatars: string[];
}

interface JVPartner {
  id: string;
  name: string;
  location: string;
  role: string;
  split: string;
  avatar?: string;
}

interface PropertyDetailsPanelProps {
  price: string;
  address: string;
  propertyImage: string;
  inspectionPeriod: string;
  dueDate: string;
  threads: PropertyThread[];
  jvPartners: JVPartner[];
}

export const PropertyDetailsPanel: React.FC<PropertyDetailsPanelProps> = ({
  price,
  address,
  propertyImage,
  inspectionPeriod,
  dueDate,
  threads,
  jvPartners,
}) => {
  const isMobile = useMediaQuery("(max-width: 768px)");
  const isTablet = useMediaQuery("(max-width: 1024px)");
  const [isThreadsOpen, setIsThreadsOpen] = useState(false);
  const [isJVOpen, setIsJVOpen] = useState(false);

  return (
    <div className="rounded-lg h-full overflow-y-auto">
      {isMobile ? (
        // Mobile Layout - Property Details at top
        <div className="space-y-4">
          {/* Row 1: Amount (left) + Share button (right) - full width */}
          <div className="flex items-center justify-between w-full px-2 ">
            <h2 className="text-2xl font-bold text-foreground">{price}</h2>
            <Button 
              size="sm"
              className="w-[73px] h-[30px] px-4 py-1 bg-[#1179EC] hover:bg-[#0f6fd8] text-white text-sm font-medium"
            >
              Share
            </Button>
          </div>

          {/* Row 2: Address - full width */}
          <p className="text-muted-foreground text-sm">{address}</p>

          {/* Row 3: Image (left) + Inspection/COB (right) - aligned with image */}
          <div className="flex gap-4">
            {/* Property Image */}
            <div className="flex-1">
              <img
                src={propertyImage}
                alt="Property"
                className="w-full h-32 object-cover rounded-lg"
              />
            </div>

            {/* Key Dates */}
            <div className="flex-1 space-y-2">
              <div className="bg-blue-50 dark:bg-blue-950/30 px-3 py-1 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Inspection Period</p>
                <p className="text-sm text-blue-800 dark:text-blue-200 font-semibold">{inspectionPeriod}</p>
              </div>
              <div className="bg-green-50 dark:bg-green-950/30 px-3 py-1 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-xs text-green-600 dark:text-green-400 font-medium">COB Date</p>
                <p className="text-sm text-green-800 dark:text-green-200 font-semibold">{dueDate}</p>
              </div>
            </div>
          </div>

          {/* Row 4: Property Threads - Collapsible */}
          <div className="bg-card p-4 rounded-lg border border-border">
            <Collapsible open={isThreadsOpen} onOpenChange={setIsThreadsOpen}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full flex items-center justify-between p-0 h-auto font-semibold text-foreground"
                >
                  <span className="flex items-center">
                    Property Threads
                  </span>
                  {isThreadsOpen ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-0">
                {threads.map((thread, index) => (
                  <div key={thread.id}>
                    <div className="flex items-start space-x-3 py-3">
                      {/* Profile Images with dynamic layout based on participant count */}
                      <div className="flex-shrink-0">
                        <div 
                          className="w-[44px] h-[44px] rounded-xl bg-[#ECEDF3] dark:bg-muted p-[5px] pt-[14px] pb-[14px] flex justify-center items-center relative"
                          style={{
                            background: 'var(--Component-colors-Utility-Gray-utility-gray-200, #ECEDF3)',
                            borderRadius: '12px',
                            paddingTop: '14px',
                            paddingRight: '5px',
                            paddingBottom: '14px',
                            paddingLeft: '5px'
                          }}
                        >
                          {thread.avatars.length === 2 ? (
                            /* 2 participants: side by side */
                            <div className="flex space-x-1">
                              <div className="w-4 h-4 rounded-full overflow-hidden">
                                <img 
                                  src={thread.avatars[0]} 
                                  alt="Participant 1" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="w-4 h-4 rounded-full overflow-hidden">
                                <img 
                                  src={thread.avatars[1]} 
                                  alt="Participant 2" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </div>
                          ) : thread.avatars.length === 3 ? (
                            /* 3 participants: 2 on top row, 1 centered below */
                            <div className="flex flex-col items-center space-y-1">
                              <div className="flex space-x-1">
                                <div className="w-4 h-4 rounded-full overflow-hidden">
                                  <img 
                                    src={thread.avatars[0]} 
                                    alt="Participant 1" 
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="w-4 h-4 rounded-full overflow-hidden">
                                  <img 
                                    src={thread.avatars[1]} 
                                    alt="Participant 2" 
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              </div>
                              <div className="w-4 h-4 rounded-full overflow-hidden">
                                <img 
                                  src={thread.avatars[2]} 
                                  alt="Participant 3" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </div>
                          ) : thread.avatars.length === 4 ? (
                            /* 4 participants: 2x2 grid */
                            <div className="grid grid-cols-2 gap-1 w-full h-full">
                              <div className="w-4 h-4 rounded-full overflow-hidden">
                                <img 
                                  src={thread.avatars[0]} 
                                  alt="Participant 1" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="w-4 h-4 rounded-full overflow-hidden">
                                <img 
                                  src={thread.avatars[1]} 
                                  alt="Participant 2" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="w-4 h-4 rounded-full overflow-hidden">
                                <img 
                                  src={thread.avatars[2]} 
                                  alt="Participant 3" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="w-4 h-4 rounded-full overflow-hidden">
                                <img 
                                  src={thread.avatars[3]} 
                                  alt="Participant 4" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </div>
                          ) : thread.avatars.length > 4 ? (
                            /* 5+ participants: 2 on top row, 1 on bottom-left, +X on bottom-right */
                            <div className="flex flex-col items-center space-y-1">
                              {/* Top row: 2 avatars side by side */}
                              <div className="flex space-x-1">
                                <div className="w-4 h-4 rounded-full overflow-hidden">
                                  <img 
                                    src={thread.avatars[0]} 
                                    alt="Participant 1" 
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="w-4 h-4 rounded-full overflow-hidden">
                                  <img 
                                    src={thread.avatars[1]} 
                                    alt="Participant 2" 
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              </div>
                              {/* Bottom row: 1 avatar + +X indicator */}
                              <div className="flex space-x-1">
                                <div className="w-4 h-4 rounded-full overflow-hidden">
                                  <img 
                                    src={thread.avatars[2]} 
                                    alt="Participant 3" 
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="w-4 h-4 rounded-full bg-muted-foreground flex items-center justify-center">
                                  <span className="text-xs font-medium text-background">
                                    +{thread.avatars.length - 3}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ) : (
                            /* 1 participant: centered */
                            <div className="w-4 h-4 rounded-full overflow-hidden">
                              <img 
                                src={thread.avatars[0]} 
                                alt="Participant 1" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Thread Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-sm font-semibold text-foreground">
                            {thread.participants.join(", ")}
                            {thread.participants.length > 3 && ` and ${thread.avatars.length - 3} others`}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {thread.message}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {thread.timestamp}
                        </span>
                      </div>
                    </div>
                    
                    {/* Separator - except for last item */}
                    {index < threads.length - 1 && (
                      <div className="border-b border-border mx-3"></div>
                    )}
                  </div>
                ))}
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Row 5: JV Agreement - Collapsible */}
          <div className="bg-card p-4 rounded-lg border border-border">
            <Collapsible open={isJVOpen} onOpenChange={setIsJVOpen}>
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full flex items-center justify-between p-0 h-auto font-semibold text-foreground"
                >
                  <span className="flex items-center">
                    JV Agreement
                  </span>
                  {isJVOpen ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-4 space-y-3">
                {jvPartners.map((partner) => (
                  <div key={partner.id} className="flex items-center justify-between p-4 bg-card rounded-2xl shadow-sm border border-border">
                    {/* Left side: Avatar and Partner Info */}
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={partner.avatar} alt={partner.name} />
                        <AvatarFallback className="bg-muted text-muted-foreground">
                          {partner.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col space-y-1">
                        <h4 className="text-sm font-semibold text-foreground">
                          {partner.name}
                        </h4>
                        <div className="flex items-center space-x-1">
                          <div className="w-3 h-3 text-red-500">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                            </svg>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {partner.location}
                          </p>
                        </div>
                        <div className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                          partner.role === 'Dispositions' 
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                        }`}>
                          {partner.role}
                        </div>
                      </div>
                    </div>

                    {/* Right side: JV Split */}
                    <div className="text-right">
                      <div className="text-lg font-bold text-foreground">
                        50%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        JV Split
                      </div>
                    </div>
                  </div>
                ))}
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>
      ) : (
        // Desktop Layout - Original structure
        <>
          {/* Section 1: Property Header with Image and Related Info */}
          <div className={`mb-6 lg:mb-4 bg-card p-3 lg:p-4 rounded-lg border border-border`}>
            <div className="flex items-center justify-between mb-2">
              <h2 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-foreground`}>{price}</h2>
            <Button 
                size={isMobile ? "sm" : "sm"}
                className="w-[73px] h-[30px] px-4 py-1 rounded bg-[#1179EC] hover:bg-[#0f6fd8] text-white text-sm font-medium"
              >
              Share
            </Button>
          </div>
            <p className="text-muted-foreground text-sm mb-4">{address}</p>

          {/* Property Image */}
          <div className="mb-4">
              <img
                src={propertyImage}
                alt="Property"
                className={`w-full object-cover rounded-lg ${isMobile ? 'h-32' : 'h-48'}`}
              />
          </div>

          {/* Key Dates */}
            <div className={`grid ${isMobile ? 'grid-cols-1 gap-2' : 'grid-cols-2 gap-3'}`}>
              <div className="bg-blue-50 dark:bg-blue-950/30 p-3 rounded-lg border border-blue-200 dark:border-blue-800">
                <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Inspection Period</p>
                <p className="text-sm text-blue-800 dark:text-blue-200 font-semibold">{inspectionPeriod}</p>
              </div>
              <div className="bg-green-50 dark:bg-green-950/30 p-3 rounded-lg border border-green-200 dark:border-green-800">
                <p className="text-xs text-green-600 dark:text-green-400 font-medium">COB Date</p>
                <p className="text-sm text-green-800 dark:text-green-200 font-semibold">{dueDate}</p>
              </div>
            </div>
          </div>

          {/* Section 2: Property Threads */}
          <div className={`mb-6 lg:mb-4 bg-card p-3 lg:p-4 rounded-lg border border-border`}>
            <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-foreground mb-4 flex items-center`}>
              Property Threads
            </h3>
            <div className="space-y-0">
              {threads.map((thread, index) => (
                <div key={thread.id}>
                  <div className={`flex items-start space-x-3 ${isMobile ? 'py-3' : 'py-4'}`}>
                    {/* Profile Images with dynamic layout based on participant count */}
                    <div className="flex-shrink-0">
                      <div 
                        className={`${isMobile ? 'w-[44px] h-[44px]' : 'w-[52px] h-[52px]'} rounded-xl bg-[#ECEDF3] dark:bg-muted p-[5px] pt-[14px] pb-[14px] flex justify-center items-center relative`}
                        style={{
                          background: 'var(--Component-colors-Utility-Gray-utility-gray-200, #ECEDF3)',
                          borderRadius: '12px',
                          paddingTop: '14px',
                          paddingRight: '5px',
                          paddingBottom: '14px',
                          paddingLeft: '5px'
                        }}
                      >
                        {thread.avatars.length === 2 ? (
                          /* 2 participants: side by side */
                          <div className="flex space-x-1">
                            <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                              <img 
                                src={thread.avatars[0]} 
                                alt="Participant 1" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                              <img 
                                src={thread.avatars[1]} 
                                alt="Participant 2" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                        ) : thread.avatars.length === 3 ? (
                          /* 3 participants: 2 on top row, 1 centered below */
                          <div className="flex flex-col items-center space-y-1">
                            <div className="flex space-x-1">
                              <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                                <img 
                                  src={thread.avatars[0]} 
                                  alt="Participant 1" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                                <img 
                                  src={thread.avatars[1]} 
                                  alt="Participant 2" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </div>
                            <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                              <img 
                                src={thread.avatars[2]} 
                                alt="Participant 3" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                        ) : thread.avatars.length === 4 ? (
                          /* 4 participants: 2x2 grid */
                          <div className="grid grid-cols-2 gap-1 w-full h-full">
                            <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                              <img 
                                src={thread.avatars[0]} 
                                alt="Participant 1" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                              <img 
                                src={thread.avatars[1]} 
                                alt="Participant 2" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                              <img 
                                src={thread.avatars[2]} 
                                alt="Participant 3" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                              <img 
                                src={thread.avatars[3]} 
                                alt="Participant 4" 
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </div>
                        ) : thread.avatars.length > 4 ? (
                          /* 5+ participants: 2 on top row, 1 on bottom-left, +X on bottom-right */
                          <div className="flex flex-col items-center space-y-1">
                            {/* Top row: 2 avatars side by side */}
                            <div className="flex space-x-1">
                              <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                                <img 
                                  src={thread.avatars[0]} 
                                  alt="Participant 1" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                                <img 
                                  src={thread.avatars[1]} 
                                  alt="Participant 2" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            </div>
                            {/* Bottom row: 1 avatar + +X indicator */}
                            <div className="flex space-x-1">
                              <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                                <img 
                                  src={thread.avatars[2]} 
                                  alt="Participant 3" 
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full bg-muted-foreground flex items-center justify-center`}>
                                <span className={`${isMobile ? 'text-xs' : 'text-xs'} font-medium text-background`}>
                                  +{thread.avatars.length - 3}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* 1 participant: centered */
                          <div className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} rounded-full overflow-hidden`}>
                            <img 
                              src={thread.avatars[0]} 
                              alt="Participant 1" 
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Thread Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className={`${isMobile ? 'text-sm' : 'text-base'} font-semibold text-foreground`}>
                            {thread.participants.join(", ")}
                            {thread.participants.length > 3 && ` and ${thread.avatars.length - 3} others`}
                          </span>
                        </div>
                        <p className={`${isMobile ? 'text-sm' : 'text-base'} text-muted-foreground mb-2`}>
                          {thread.message}
                        </p>
                        <span className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                          {thread.timestamp}
                        </span>
                      </div>
                    </div>
                    
                    {/* Separator - except for last item */}
                    {index < threads.length - 1 && (
                      <div className="border-b border-border mx-3"></div>
                    )}
                  </div>
                ))}
            </div>
          </div>

          {/* Section 3: JV Agreement */}
          <div className={`bg-card p-3 lg:p-4 rounded-lg border border-border`}>
            <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-foreground mb-4 flex items-center`}>
              JV Agreement
            </h3>
            <div className="space-y-3">
              {jvPartners.map((partner) => (
                <div key={partner.id} className="flex items-center justify-between p-4 bg-card rounded-lg shadow-sm border border-border">
                  {/* Left side: Avatar and Partner Info */}
                  <div className="flex items-center space-x-3">
                    <Avatar className={`${isMobile ? 'w-10 h-10' : 'w-12 h-12'}`}>
                      <AvatarImage src={partner.avatar} alt={partner.name} />
                      <AvatarFallback className="bg-muted text-muted-foreground">
                        {partner.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col space-y-1">
                      <h4 className={`${isMobile ? 'text-sm' : 'text-base'} font-semibold text-foreground`}>
                        {partner.name}
                      </h4>
                      <div className="flex items-center space-x-1">
                        <div className="w-3 h-3 text-red-500">
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                          </svg>
                        </div>
                        <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                          {partner.location}
                        </p>
                      </div>
                      <div className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                        partner.role === 'Dispositions' 
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                      }`}>
                        {partner.role}
                      </div>
                    </div>
                  </div>

                  {/* Right side: JV Split */}
                  <div className="text-right">
                    <div className={`${isMobile ? 'text-lg' : 'text-xl'} font-bold text-foreground`}>
                      50%
                    </div>
                    <div className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
                      JV Split
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default PropertyDetailsPanel;
