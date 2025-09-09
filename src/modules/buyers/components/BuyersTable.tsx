import { useState, useMemo } from "react";
import { UserCard } from "@/components/shared/UserCard";
import { Button } from "@/components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useIsMobile } from "@/hooks/use-mobile";
import { Eye, MessageSquare, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Temporary type & mock data. Replace with API fetched types once available.
export type Buyer = {
  id: string;
  name: string;
  location: string;
  points: number;
  markets: string[]; // e.g. ["Austin, TX", "Phoenix, AZ"]
  exitStrategies: string[]; // e.g. ["STD", "MTD", "LTD"]
  dealTypes: string[]; // e.g. ["Cash", "Creative"]
  profilePicture?: string;
};

import { mockBuyers } from "./buyers-mock-data";

import { Link } from "react-router";
import type { UserBuyer } from "@/redux/api/buybox/buyboxTypes";

const colorMap: Record<string, string> = {
  STD: "bg-rose-50 text-rose-600 border border-rose-100",
  MTD: "bg-blue-50 text-blue-600 border border-blue-100",
  LTD: "bg-green-50 text-green-600 border border-green-100",
  "Co-living": "bg-sky-50 text-sky-700 border border-sky-100",
  "Section 8": "bg-amber-50 text-amber-700 border border-amber-100",
  "Short Term Rental": "bg-rose-50 text-rose-600 border border-rose-100",
  "Mid Term Rental": "bg-blue-50 text-blue-600 border border-blue-100",
  "Long Term Rental": "bg-green-50 text-green-600 border border-green-100",
  Creative: "text-pink-600",
  Cash: "text-amber-600",
};

const MobileBuyerCard = ({ buyer }: { buyer: UserBuyer }) => {
  return (
    <div className="bg-card text-card-foreground border-border flex h-full flex-col gap-3 rounded-lg border p-4 shadow-sm">
      <UserCard
        name={buyer.firstName}
        location={buyer.phoneNumber}
        profilePicture={"buyer.profilePicture"}
      />
      {/* <div className="flex flex-wrap gap-1">
        {buyer.exitStrategies.slice(0, 3).map((es) => (
          <span
            key={es}
            className={cn(
              "rounded-md px-2 py-0.5 text-[10px] font-medium",
              colorMap[es],
            )}
          >
            {es}
          </span>
        ))}
        {buyer.exitStrategies.length > 3 && (
          <span className="text-muted-foreground text-[10px]">...</span>
        )}
      </div> */}
      {/* <div className="text-xs">
        <span className="font-medium">Deal Types: </span>
        {buyer.dealTypes.map((d, i) => (
          <span
            key={d}
            className={cn(colorMap[d], "font-semibold", i > 0 && "ml-1")}
          >
            {d}
            {i < buyer.dealTypes.length - 1 && ","}
          </span>
        ))}
      </div> */}
      <div className="mt-auto flex items-center gap-2 pt-2">
        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
          <MessageSquare className="mr-1 h-3.5 w-3.5" />
          View Buy Box(s)
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7">
          <Plus className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7">
          <Eye className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export interface BuyersTableProps {
  buyers?: UserBuyer[];
  dealTypeFilter?: string; // 'Cash' | 'Creative' | undefined
  searchLocation?: string; // search text for markets/location
  viewMode?: "table" | "grid";
}

export const BuyersTable = ({
  buyers = [],
  dealTypeFilter,
  searchLocation,
  viewMode = "table",
}: BuyersTableProps) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const isMobile = useIsMobile();

  const filtered = useMemo(() => {
    return buyers.filter((b) => {
      // const byDeal = dealTypeFilter
      //   ? b.dealTypes
      //       .map((d) => d.toLowerCase())
      //       .includes(dealTypeFilter.toLowerCase())
      //   : true;
      // const query = searchLocation?.trim().toLowerCase();
      // const byLocation = query
      //   ? b.location.toLowerCase().includes(query) ||
      //     b.markets.some((m) => m.toLowerCase().includes(query))
      //   : true;
      return b;
      return byDeal && byLocation;
    });
  }, [buyers, dealTypeFilter, searchLocation]);

  const last = currentPage * perPage;
  const first = last - perPage;
  const current = filtered.slice(first, last);
  const pageCount = Math.ceil(filtered.length / perPage) || 1;

  const PaginationControls = () => (
    <div className="flex flex-col items-center justify-between gap-4 p-4 sm:flex-row">
      <div className="flex items-center gap-2 text-sm text-nowrap">
        <span>Entries per page:</span>
        <Select
          value={String(perPage)}
          onValueChange={(v) => {
            setPerPage(Number(v));
            setCurrentPage(1);
          }}
        >
          <SelectTrigger className="w-[70px]">
            <SelectValue placeholder={perPage} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="20">20</SelectItem>
            <SelectItem value="50">50</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Pagination className="mx-auto w-fit sm:mx-0">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setCurrentPage((p) => Math.max(1, p - 1));
              }}
              className={
                currentPage === 1 ? "pointer-events-none opacity-50" : undefined
              }
            />
          </PaginationItem>
          {[...Array(pageCount).keys()].map((n) => (
            <PaginationItem key={n + 1}>
              <PaginationLink
                href="#"
                isActive={currentPage === n + 1}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentPage(n + 1);
                }}
              >
                {n + 1}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setCurrentPage((p) => Math.min(pageCount, p + 1));
              }}
              className={
                currentPage === pageCount
                  ? "pointer-events-none opacity-50"
                  : undefined
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );

  if (isMobile) {
    return (
      <div className="w-full">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {current.map((b) => (
            <MobileBuyerCard key={b.buyerID} buyer={b} />
          ))}
        </div>
        <PaginationControls />
      </div>
    );
  }

  if (viewMode === "grid") {
    return (
      <div className="w-full">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {current.map((b) => (
            <MobileBuyerCard key={b.id} buyer={b} />
          ))}
        </div>
        <PaginationControls />
      </div>
    );
  }

  return (
    <div className="bg-card w-full rounded-lg border-none">
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader className="bg-popover">
            <TableRow>
              <TableHead className="w-[300px]">Name</TableHead>
              <TableHead>Points</TableHead>
              <TableHead>Market(s)</TableHead>
              <TableHead>Exit Strategies</TableHead>
              <TableHead>Deal Type</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {current.map((buyer) => (
              <TableRow key={buyer.buyerID} className="text-nowrap">
                <TableCell className="font-medium">
                  <UserCard
                    name={buyer.firstName}
                    location={buyer.phoneNumber}
                    profilePicture={"buyer.profilePicture"}
                  />
                </TableCell>
                <TableCell>{/* {buyer.points.toLocaleString()} */}</TableCell>
                <TableCell>
                  {/* <div className="flex flex-col gap-1">
                    {buyer.markets.slice(0, 1).map((m) => (
                      <div key={m} className="flex items-center gap-1">
                        {m}
                      </div>
                    ))}
                  </div> */}
                </TableCell>
                <TableCell>
                  {/* <div className="flex flex-wrap gap-1">
                    {buyer.exitStrategies.slice(0, 3).map((es) => (
                      <Badge
                        key={es}
                        variant="outline"
                        className={cn(
                          "rounded-md px-2 py-0.5 text-xs font-medium",
                          colorMap[es],
                        )}
                      >
                        {es}
                      </Badge>
                    ))}
                    {buyer.exitStrategies.length > 3 && (
                      <span className="text-muted-foreground text-xs">...</span>
                    )}
                  </div> */}
                </TableCell>
                <TableCell>
                  {/* {buyer.dealTypes.map((d, i) => (
                    <span
                      key={d}
                      className={cn(
                        "font-semibold",
                        colorMap[d],
                        i > 0 && "ml-1",
                      )}
                    >
                      {d}
                      {i < buyer.dealTypes.length - 1 && ","}
                    </span>
                  ))} */}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Link to={`/buyers-box/${buyer.buyerID}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs"
                      >
                        <MessageSquare className="mr-1 h-4 w-4" />
                        View Buy Box(s)
                      </Button>
                    </Link>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Plus className="h-5 w-5" />
                    </Button>
                    <Link to={"/user/f18bb500-1041-70bc-4870-e22de42c0f61"}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Eye className="h-5 w-5" />
                      </Button>
                    </Link>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <PaginationControls />
    </div>
  );
};

export default BuyersTable;
