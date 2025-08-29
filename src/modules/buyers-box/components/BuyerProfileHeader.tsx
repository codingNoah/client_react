"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Mail, Phone, CheckCircle } from "lucide-react";
import React from "react";
import InfoCard from "./InfoCard";
import MapIcon from "@/assets/icons/map.svg?react"
import BuyerBadgeIcon from "@/assets/icons/buyer_badge.svg?react"
import CallIcon from "@/assets/icons/call.svg?react"
import MailIcon from "@/assets/icons/mail-01.svg?react"

interface BuyerMetrics {
  currentBudget: string;
  buyBoxes: number;
  active: number;
  matchRate: string;
}

interface BuyerProfile {
  name: string;
  avatar: string;
  location: string;
  phone: string;
  email: string;
  metrics: BuyerMetrics;
}

interface BuyerProfileHeaderProps extends BuyerProfile {}

export default function BuyerProfileHeader({
  name,
  avatar,
  location,
  phone,
  email,
  metrics,
}: BuyerProfileHeaderProps) {
  return (
    <Card className="w-full mb-4 sm:mb-6 bg-card border-border">
      <CardContent className="px-3 sm:px-4 md:px-6 flex-wrap">
        <div className="flex flex-col 2xl:flex-row 2xl:items-start 2xl:justify-between gap-4 sm:gap-6">
          {/* Left side: Profile Info */}
          <div className="flex flex-col 2xl:flex-row gap-4 sm:gap-6 2xl:flex-shrink-0 2xl:min-w-0">
            {/* Mobile/Tablet Layout: Image, Name, and Contact Info */}
            <div className="flex flex-row 2xl:hidden items-start gap-4 sm:gap-6">
              <div className="flex-shrink-0 self-start">
                <img 
                  src={avatar} 
                  alt={name} 
                  className="w-20 h-20 sm:w-24 sm:h-24 md:w-[124px] md:h-[124px] rounded-[10px] border-2 border-white dark:border-gray-800 object-cover"
                />
              </div>
              
              {/* Name, Address and Phone */}
              <div className="flex flex-col sm:gap-3">
                <div className="flex flex-row items-center gap-2 sm:gap-3">
                  <h2 className="font-poppins text-xl sm:font-medium font-medium text-foreground truncate">{name}</h2>
                  <BuyerBadgeIcon className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
                </div>
                
                <div className="flex flex-col sm:gap-3">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MapIcon className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
                    <span className="font-poppins text-sm truncate">{location}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <CallIcon className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
                    <span className="font-poppins text-sm truncate">{phone}</span>
                  </div>
                  
                  {/* Email for sm screens and up - integrated with other contact info */}
                  <div className="hidden sm:flex items-center gap-3 text-muted-foreground">
                    <MailIcon className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
                    <span className="font-poppins text-sm truncate">{email}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Mobile only: Email on separate row (visible only on xs screens) */}
            <div className="flex sm:hidden 2xl:hidden items-center gap-3 text-muted-foreground">
              <MailIcon className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
              <span className="font-poppins text-sm truncate">{email}</span>
            </div>
            
            {/* Desktop Layout: Original side-by-side */}
            <div className="hidden 2xl:flex flex-row items-start gap-4 sm:gap-6">
              <div className="flex-shrink-0 self-start">
                <img 
                  src={avatar} 
                  alt={name} 
                  className="w-20 h-20 sm:w-24 sm:h-24 md:w-[124px] md:h-[124px] rounded-[10px] border-2 border-white dark:border-gray-800 object-cover"
                />
              </div>
              
              <div className="space-y-3 flex-1 text-left min-w-0">
                <div className="flex flex-row items-center gap-2 sm:gap-3">
                  <h2 className="font-poppins text-xl sm:text-2xl font-medium text-foreground truncate">{name}</h2>
                  <BuyerBadgeIcon className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MapIcon className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
                    <span className="font-poppins text-sm truncate">{location}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <CallIcon className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
                    <span className="text-sm truncate">{phone}</span>
                  </div>
                  
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MailIcon className="h-4 w-4 text-red-500 dark:text-red-400 flex-shrink-0" />
                    <span className="text-sm truncate">{email}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right side: Metrics using reusable InfoCard components */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 md:gap-4 w-full 2xl:w-auto 2xl:flex-shrink-0">
            <div className="w-full min-w-0 flex justify-center 2xl:justify-start">
              <InfoCard
                value={metrics.currentBudget}
                label="Current Budget"
              />
            </div>
            
            <div className="w-full min-w-0 flex justify-center 2xl:justify-start">
              <InfoCard
                value={metrics.buyBoxes}
                label="Buy Boxes"
              />
            </div>
            
            <div className="w-full min-w-0 flex justify-center 2xl:justify-start">
              <InfoCard
                value={metrics.active}
                label="Active"
              />
            </div>
            
            <div className="w-full min-w-0 flex justify-center 2xl:justify-start">
              <InfoCard
                value={metrics.matchRate}
                label="Match Rate"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

