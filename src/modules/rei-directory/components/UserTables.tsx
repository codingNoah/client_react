import { ExpertiseBadge } from "@/components/shared/ExpertiseBadge";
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
import { cn, toPhoneFormat } from "@/lib/utils";
import { Eye, Mail, Phone } from "lucide-react";
import { useState, useMemo } from "react";
import { useReiDirectoryData } from "../context/useReiDirectory";
import UserConnection from "@/components/shared/UserConnection";
import { Link } from "react-router";
import { selectCurrentUser } from "@/redux/api/auth/userSlice";
import { useSelector } from "react-redux";

type TUser = {
  id: string;
  name: string;
  connection: string;
  location: string;
  expertise: string[];
  phone: string;
  email: string;
  showEmail?: boolean;
  showPhone?: boolean;
  profilePicture: string;
  isFavorite?: boolean;
};

const expertiseColors: { [key: string]: string } = {
  Acquisitions: "bg-cyan-100 text-cyan-800",
  "Lead Manager": "bg-cyan-100 text-cyan-800",
  Private_Money_Partner: "bg-red-100 text-red-800",
  Disposition: "bg-purple-100 text-purple-800",
  "Disposition Assistant": "bg-purple-100 text-purple-800",
  Lender: "bg-yellow-100 text-yellow-800",
  MLS_Agent: "bg-blue-100 text-blue-800",
};

// Temporary adapter from API model to local view model (will be revisited when pagination is added)
const mapApiUserToLocal = (u: any): TUser => ({
  id: u.id,
  name: u.firstName || u.name || "Unknown",
  connection: "", // placeholder until connection logic defined
  location: u.location || "",
  expertise: u.expertise ? [u.expertise] : [],
  phone: u.phone || "Hidden",
  email: u.email || "Hidden",
  profilePicture: u.img || u.profilePicture || "",
});

const MobileUserCard = ({ user }: { user: TUser }) => {
  return (
    <div className="bg-card text-card-foreground border-border flex h-full flex-col gap-4 rounded-lg border p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <UserCard {...user} />
        <div className="flex flex-wrap gap-2">
          {user.expertise.map((exp) => (
            <ExpertiseBadge
              expertise={exp}
              key={exp}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-semibold",
                expertiseColors[exp] || "bg-gray-100 text-gray-800",
              )}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-between gap-2">
        <div className="flex flex-col gap-2 text-sm">
          <div className="text-muted-foreground flex items-center gap-2">
            <Phone className="h-4 w-4 flex-shrink-0" />
            <span>{toPhoneFormat(user.phone)}</span>
          </div>
          <div className="text-muted-foreground flex items-center gap-2">
            <Mail className="h-4 w-4 flex-shrink-0" />
            <span>{user.email}</span>
          </div>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
          <UserConnection
            targetUserId={user.id}
            variant="icon"
            className="[&>*]:h-4 [&>*]:w-4"
          />
          <Button
            variant="outline"
            className="text-primary border-primary/50"
            size="icon"
          >
            <Eye className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

const UserTables = ({ isNetwork = false }: { isNetwork?: boolean }) => {
  const loggedInUser = useSelector(selectCurrentUser);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(10);
  const { users: apiUsers, isLoading, error } = useReiDirectoryData();

  const adaptedUsers = useMemo(
    () => apiUsers.map(mapApiUserToLocal),
    [apiUsers],
  );

  const isMobile: boolean = useIsMobile();

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = adaptedUsers.slice(indexOfFirstUser, indexOfLastUser);
  const pageCount = Math.max(1, Math.ceil(adaptedUsers.length / usersPerPage));

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleUsersPerPageChange = (value: string) => {
    setUsersPerPage(Number(value));
    setCurrentPage(1);
  };

  const MobileUserCards = ({ users }: { users: TUser[] }) => {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {users.map((user) => (
          <MobileUserCard key={user.email} user={user} />
        ))}
      </div>
    );
  };

  const PaginationControls = () => (
    <div className="flex flex-col items-center justify-between gap-4 p-4 sm:flex-row">
      <div className="flex items-center gap-2 text-sm text-nowrap">
        <span>Entries per page:</span>
        <Select
          value={String(usersPerPage)}
          onValueChange={handleUsersPerPageChange}
        >
          <SelectTrigger className="w-[70px]">
            <SelectValue placeholder={usersPerPage} />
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
                handlePageChange(Math.max(1, currentPage - 1));
              }}
              className={
                currentPage === 1 ? "pointer-events-none opacity-50" : undefined
              }
            />
          </PaginationItem>
          {[...Array(pageCount).keys()].map((number) => (
            <PaginationItem key={number + 1}>
              <PaginationLink
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handlePageChange(number + 1);
                }}
                isActive={currentPage === number + 1}
              >
                {number + 1}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(e) => {
                e.preventDefault();
                handlePageChange(Math.min(pageCount, currentPage + 1));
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

  if (isLoading) {
    return (
      <div className="text-muted-foreground p-4 text-sm">
        Loading directory...
      </div>
    );
  }
  if (error) {
    return (
      <div className="text-destructive p-4 text-sm">Failed to load users.</div>
    );
  }

  if (isMobile) {
    return (
      <div className="w-full">
        <MobileUserCards users={currentUsers} />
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
              <TableHead>Expertise</TableHead>
              <TableHead>Phone Number</TableHead>
              <TableHead>Email Address</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentUsers
              .filter((user) => user.id !== loggedInUser?.id)
              .map((user) => (
                <TableRow key={user.id} className="text-nowrap">
                  <TableCell className="font-medium">
                    <UserCard
                      {...user}
                      profilePicture={user.profilePicture}
                      isNetwork={isNetwork}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      {user.expertise.map((exp) => (
                        <ExpertiseBadge
                          expertise={exp}
                          key={exp}
                          className={cn(
                            "rounded-md px-2 py-1 text-xs font-semibold",
                            expertiseColors[exp] || "bg-gray-100 text-gray-800",
                          )}
                        />
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>{toPhoneFormat(user.phone)}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <UserConnection targetUserId={user.id} variant="icon" />
                      <Link to={`/user/${user.id}`}>
                        <Button variant="ghost" size="icon">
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

export default UserTables;
