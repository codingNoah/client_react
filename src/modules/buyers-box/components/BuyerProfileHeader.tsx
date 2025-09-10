"use client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Mail, Phone, CheckCircle } from "lucide-react";
import React from "react";
import InfoCard from "./InfoCard";
import MapIcon from "@/assets/icons/map.svg?react";
import BuyerBadgeIcon from "@/assets/icons/buyer_badge.svg?react";
import CallIcon from "@/assets/icons/call.svg?react";
import MailIcon from "@/assets/icons/mail-01.svg?react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/redux/api/auth/userSlice";
import type { BuyerDetail } from "@/redux/api/buybox/buyboxAPI";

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

interface BuyerProfileHeaderProps {
  buyer: BuyerDetail;
}
export default function BuyerProfileHeader({ buyer }: BuyerProfileHeaderProps) {
  const user = useSelector(selectCurrentUser);
  console.log("buyer", buyer);
  return (
    <Card className="bg-card border-border mb-4 w-full sm:mb-6">
      <CardContent className="flex-wrap px-3 sm:px-4 md:px-6">
        <div className="flex flex-col gap-4 sm:gap-6 2xl:flex-row 2xl:items-start 2xl:justify-between">
          {/* Left side: Profile Info */}
          <div className="flex flex-col gap-4 sm:gap-6 2xl:min-w-0 2xl:flex-shrink-0 2xl:flex-row">
            {/* Mobile/Tablet Layout: Image, Name, and Contact Info */}
            <div className="flex flex-row items-start gap-4 sm:gap-6 2xl:hidden">
              <div className="flex-shrink-0 self-start">
                <img
                  src={buyer?.avatar}
                  alt={buyer?.firstName}
                  className="h-20 w-20 rounded-[10px] border-2 border-white object-cover sm:h-24 sm:w-24 md:h-[124px] md:w-[124px] dark:border-gray-800"
                />
              </div>

              {/* Name, Address and Phone */}
              <div className="flex flex-col sm:gap-3">
                <div className="flex flex-row items-center gap-2 sm:gap-3">
                  <h2 className="font-poppins text-foreground truncate text-xl font-medium sm:font-medium">
                    {buyer?.firstName} {buyer?.lastName}
                  </h2>
                  <BuyerBadgeIcon className="h-4 w-4 flex-shrink-0 text-red-500 dark:text-red-400" />
                </div>

                <div className="flex flex-col sm:gap-3">
                  <div className="text-muted-foreground flex items-center gap-3">
                    <MapIcon className="h-4 w-4 flex-shrink-0 text-red-500 dark:text-red-400" />
                    <span className="font-poppins truncate text-sm">
                      {buyer?.location}
                    </span>
                  </div>

                  <div className="text-muted-foreground flex items-center gap-3">
                    <CallIcon className="h-4 w-4 flex-shrink-0 text-red-500 dark:text-red-400" />
                    <span className="font-poppins truncate text-sm">
                      {buyer?.phoneNumber}
                    </span>
                  </div>

                  {/* Email for sm screens and up - integrated with other contact info */}
                  <div className="text-muted-foreground hidden items-center gap-3 sm:flex">
                    <MailIcon className="h-4 w-4 flex-shrink-0 text-red-500 dark:text-red-400" />
                    <span className="font-poppins truncate text-sm">
                      {buyer?.email}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mobile only: Email on separate row (visible only on xs screens) */}
            <div className="text-muted-foreground flex items-center gap-3 sm:hidden 2xl:hidden">
              <MailIcon className="h-4 w-4 flex-shrink-0 text-red-500 dark:text-red-400" />
              <span className="font-poppins truncate text-sm">
                {" "}
                {buyer?.email}
              </span>
            </div>

            {/* Desktop Layout: Original side-by-side */}
            <div className="hidden flex-row items-start gap-4 sm:gap-6 2xl:flex">
              <div className="flex-shrink-0 self-start">
                <img
                  src={user?.avatar}
                  alt={buyer?.firstName}
                  className="h-20 w-20 rounded-[10px] border-2 border-white object-cover sm:h-24 sm:w-24 md:h-[124px] md:w-[124px] dark:border-gray-800"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-3 text-left">
                <div className="flex flex-row items-center gap-2 sm:gap-3">
                  <h2 className="font-poppins text-foreground truncate text-xl font-medium sm:text-2xl">
                    {buyer?.firstName} {buyer?.lastName}
                  </h2>
                  <BuyerBadgeIcon className="h-4 w-4 flex-shrink-0 text-red-500 dark:text-red-400" />
                </div>

                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center gap-3">
                    <MapIcon className="h-4 w-4 flex-shrink-0 text-red-500 dark:text-red-400" />
                    <span className="font-poppins truncate text-sm">
                      {buyer?.firstName} {buyer?.lastName}
                    </span>
                  </div>

                  <div className="text-muted-foreground flex items-center gap-3">
                    <CallIcon className="h-4 w-4 flex-shrink-0 text-red-500 dark:text-red-400" />
                    <span className="truncate text-sm">{user?.location}</span>
                  </div>

                  <div className="text-muted-foreground flex items-center gap-3">
                    <MailIcon className="h-4 w-4 flex-shrink-0 text-red-500 dark:text-red-400" />
                    <span className="truncate text-sm">{buyer?.email}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right side: Metrics using reusable InfoCard components */}
          <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 md:gap-4 2xl:w-auto 2xl:flex-shrink-0">
            <div className="flex w-full min-w-0 justify-center 2xl:justify-start">
              <InfoCard value={100} label="Current Budget" />
            </div>

            <div className="flex w-full min-w-0 justify-center 2xl:justify-start">
              <InfoCard value={100} label="Buy Boxes" />
            </div>

            <div className="flex w-full min-w-0 justify-center 2xl:justify-start">
              <InfoCard value={100} label="Active" />
            </div>

            <div className="flex w-full min-w-0 justify-center 2xl:justify-start">
              <InfoCard value={100} label="Match Rate" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
