"use client";

import { Button } from "@/components/ui/button";
import {
  Search,
  Mic,
  Plus,
  Copy,
  Grid3X3,
  Clock,
  Home,
  Folder,
  PlusCircle,
} from "lucide-react";
import REISearchLogo from "@/assets/rei_logo_withoutcom.svg?react";

function NavigationBar() {
  const navItems = [
    { label: "Drafts", count: 1 },
    { label: "Shared", count: 1 },
    { label: "Posted Properties", count: 3 },
    { label: "Address Requests", count: 0 },
    { label: "Offers", count: 0 },
    { label: "View All", count: null },
  ];

  const custom = [
    { label: "Due Diligence Reports", count: 1 },
    { label: "Konny", count: 1 },
    { label: "Financial Projections", count: 1 },
  ];

  return (
    <div className="w-full border-b border-gray-200 px-4 py-3">
      <div className="mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {navItems.map((item, index) => (
            <button
              key={index}
              className="flex items-center space-x-1 text-sm text-gray-600 transition-colors hover:text-gray-900"
            >
              <span>{item.label}</span>
              {item.count !== null && (
                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gray-300 px-1.5 py-0.5 text-xs text-gray-700">
                  {item.count}
                </span>
              )}
            </button>
          ))}
          <div
            key="separator"
            className="flex h-6 w-[2px] justify-center bg-gray-300 align-middle"
          />
          {custom.map((item, index) => (
            <button
              key={index}
              className="flex items-center space-x-1 text-sm text-gray-600 transition-colors hover:text-gray-900"
            >
              <span>{item.label}</span>
              {item.count !== null && (
                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gray-300 px-1.5 py-0.5 text-xs text-gray-700">
                  {item.count}
                </span>
              )}
            </button>
          ))}
          <div
            key="separator"
            className="flex h-6 w-[2px] justify-center bg-gray-300 align-middle"
          />
          <Button variant="ghost" size="icon" aria-label="Add new property">
            <PlusCircle className="text-muted-foreground h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Open folder">
            <Folder className="text-muted-foreground h-5 w-5" />
          </Button>
        </div>

        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            className="h-8 w-8 bg-transparent p-0"
          >
            <Grid3X3 className="h-4 w-4 text-blue-600" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Log In
          </Button>
          <Button
            size="sm"
            className="h-8 bg-blue-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-700"
          >
            Sign Up
          </Button>
        </div>
      </div>
    </div>
  );
}

interface PropertyCardProps {
  address: string;
  type: string;
  status: string;
  date?: string;
}

function PropertyCard({ address, type, status, date }: PropertyCardProps) {
  return (
    <div className="flex cursor-pointer flex-col items-center rounded-lg p-6 transition-shadow hover:border-gray-200 hover:shadow-md">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-white shadow">
        <Home className="h-6 w-6 text-gray-500" />
      </div>

      <div className="text-center">
        <h3 className="mb-1 text-sm font-medium text-gray-900">{address}</h3>
        <p className="mb-3 text-sm text-gray-600">{type}</p>

        {date && (
          <div className="flex items-center justify-center text-xs text-gray-500">
            <Clock className="mr-1 h-3 w-3" />
            <span>
              {status} {date}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function Footer() {
  const leftLinks = ["About", "Advertising", "Business", "How ReiSearch Works"];
  const rightLinks = ["Privacy", "Terms", "Settings"];

  return (
    <footer className="w-full px-4 py-4">
      <div className="mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-6">
          {leftLinks.map((link, index) => (
            <button
              key={index}
              className="text-sm text-gray-600 transition-colors hover:text-gray-900"
            >
              {link}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-6">
          {rightLinks.map((link, index) => (
            <button
              key={index}
              className="text-sm text-gray-600 transition-colors hover:text-gray-900"
            >
              {link}
            </button>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default function ReiSearchPage() {
  const properties = [
    {
      address: "4140 Parker Rd.",
      type: "Allentown Presentation",
      status: "Opened",
      date: "13 hours ago",
    },
    {
      address: "3891 Ranchview Dr.",
      type: "Richardson Listing",
      status: "Opened",
      date: "Yesterday",
    },
    {
      address: "2464 Royal Ln. Mesa",
      type: "Property Listing",
      status: "Opened",
      date: "August 18, 2025",
    },
    {
      address: "2715 Ash Dr. San Jose",
      type: "Dispo Presentation",
      status: "",
      date: "",
    },
    {
      address: "1901 Thornridge Cir",
      type: "Dispo Presentation",
      status: "",
      date: "",
    },
    {
      address: "3517 W. Gray St. Utica",
      type: "Lender Presentation",
      status: "",
      date: "",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F6FC]">
      <NavigationBar />

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        {/* Logo */}
        <div className="mb-12">
          <REISearchLogo className="h-20 w-auto" />
        </div>

        {/* Search Bar */}
        <div className="mb-10 w-full max-w-2xl">
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search for people or properties..."
              className="w-full rounded-lg border border-gray-300 py-4 pr-12 pl-12 text-base shadow-sm focus:border-transparent focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-4">
              <button className="rounded-full p-1 transition-colors hover:bg-gray-100">
                <Mic className="h-5 w-5 text-gray-400" />
              </button>
            </div>
          </div>
        </div>

        {/* Property Cards Grid */}
        <div className="mb-6 w-full">
          <div className="flex flex-wrap justify-center gap-4">
            {properties.map((property, index) => (
              <PropertyCard
                key={index}
                address={property.address}
                type={property.type}
                status={property.status}
                date={property.date}
              />
            ))}

            {/* Add Shortcut Card */}
            <div className="flex cursor-pointer flex-col items-center rounded-lg border-gray-300 p-6 transition-colors hover:border-gray-400">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-gray-50">
                <div className="flex size-12 items-center justify-center rounded-full bg-white text-2xl font-bold text-gray-400 shadow">
                  <Plus className="h-6 w-6 font-bold" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Add Shortcut</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            className="bg-accent text-accent-foreground rounded-md border-none border-gray-300 px-6 py-2 text-sm font-medium transition-colors hover:bg-gray-50"
          >
            Property Search
          </Button>
          <Button
            variant="outline"
            className="bg-accent text-accent-foreground rounded-md border-none border-gray-300 px-6 py-2 text-sm font-medium transition-colors hover:bg-gray-50"
          >
            Visit Our Services
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
}
