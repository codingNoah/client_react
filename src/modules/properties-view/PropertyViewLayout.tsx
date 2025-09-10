// Import Link and useLocation from react-router-dom for navigation
import { Link, Outlet, useLocation } from "react-router";

import {
  Folder,
  LayoutGrid,
  List,
  MapPin,
  PlusCircle,
  Filter,
  Search,
  ChevronDown, // Added for the search input
} from "lucide-react";

import { cn } from "@/lib/utils"; // Assumes you have the cn utility from shadcn/ui
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { usePropertyViewContext } from "./context/PropertyViewContext";
import { PropertyChartCard } from "./components/chartCards";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useEffect } from "react";
import { useGetMyPropertiesStatisticsQuery } from "@/redux/api/property/propertyApi";
import type { PropertyStatistics } from "./Pages/PropertyBase";
import NavLink from "./Pages/NavLink";

// --- Custom Navigation Component ---
// This is created to handle the specific Link-based navigation and styling

const navLinks = [
  { href: "/properties", label: "All" },
  { href: "/properties/drafts", label: "Drafts", count: 2 },
  { href: "/properties/shared", label: "Shared", count: 1 },
  { href: "/properties/published", label: "Published", count: 3 },
  { href: "/properties/requests", label: "Address Requests", count: 0 },
  { href: "/properties/offers", label: "Offers", count: 0 },
  { isSeparator: true }, // Used to render the divider
  { href: "/properties/folder", label: "My Folder", count: 0 },
];

interface PropertiesNavProps {
  statisticsData: PropertyStatistics;
}

const PropertiesNav: React.FC<PropertiesNavProps> = ({ statisticsData }) => {
  const { pathname } = useLocation();
  console.log("statisticsData in component", statisticsData);
  console.log(pathname === "/properties/drafts");

  const totalProperties =
    statisticsData.draftCount.count +
    statisticsData.sharedPropertyCount.count +
    statisticsData.publishedCount.count;
  return (
    <nav className="flex items-center space-x-4">
      {/* { href: "/properties/drafts", label: "Drafts", count: 2 },
  { href: "/properties/shared", label: "Shared", count: 1 },
  { href: "/properties/published", label: "Published", count: 3 },
  { href: "/properties/requests", label: "Address Requests", count: 0 },
  { href: "/properties/offers", label: "Offers", count: 0 },
  { href: "/properties", label: "All" },
  { isSeparator: true }, // Used to render the divider

  { href: "/properties/folder", label: "My Folder", count: 0 }, */}
      <NavLink path="/properties" count={totalProperties} name="All" />

      <NavLink
        path="/properties/drafts"
        count={statisticsData.draftCount.count}
        name="Drafts"
      />
      <NavLink
        path="/properties/shared"
        count={statisticsData.sharedPropertyCount.count}
        name="Shared"
      />
      <NavLink
        path="/properties/published"
        count={statisticsData.publishedCount.count}
        name="Published"
      />
      <NavLink path="/properties/offers" count={0} name="Offers" />
      <NavLink path="/properties/folder" count={0} name="Folder" />
    </nav>
  );
};

const PropertiesNavMobile = () => {
  const { pathname } = useLocation();
  const activeLink =
    navLinks.find((link) => !link.isSeparator && pathname === link.href) ||
    navLinks.find((link) => link.label === "View All");

  return (
    <div className="flex items-center justify-between">
      <span className="text-foreground text-lg font-semibold">
        {activeLink?.label}
        {activeLink?.count !== undefined && (
          <Badge className="bg-accent text-accent-foreground ml-2">
            {activeLink.count}
          </Badge>
        )}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2">
            <ChevronDown className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {navLinks.map((link, index) => {
            if (link.isSeparator) {
              return <DropdownMenuSeparator key={`sep-${index}`} />;
            }
            const isActive = pathname === link.href;
            return (
              <DropdownMenuItem key={link.href} asChild>
                <Link
                  to={link.href!}
                  className={cn("flex w-full items-center justify-between", {
                    "bg-accent text-accent-foreground": isActive,
                  })}
                >
                  <span>{link.label}</span>
                  {link.count !== undefined && (
                    <Badge variant={isActive ? "default" : "secondary"}>
                      {link.count}
                    </Badge>
                  )}
                </Link>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export function PropertyViewLayout() {
  const { view, setView } = usePropertyViewContext();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const location = useLocation();
  const isOffersRequestsPage = location.pathname.includes("/properties");
  const {
    data: responseDataStatistics,
    // isLoading,
    // isFetching,
    // isError,
    // error,
    // refetch,
  } = useGetMyPropertiesStatisticsQuery();
  const statisticsData = responseDataStatistics?.data || {
    draftCount: { count: 0 },
    publishedCount: { count: 0 },
    savedPropertyCount: { count: 0 },
    sharedPropertyCount: { count: 0 },
  };
  console.log("statisticsData", statisticsData);

  useEffect(() => {
    if (!isDesktop) {
      setView("grid");
    }
  }, [isDesktop, setView]);

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="bg-card text-card-foreground w-full space-y-4 rounded-lg p-4 shadow-none">
        <header className="border-border relative border-b text-nowrap">
          {/* Top section with Title and Action Icons */}
          <div className="scrollbar-hide flex items-center justify-between space-x-4 overflow-x-auto">
            <h1 className="text-foreground text-xl font-bold">My Properties</h1>
            <div className="flex items-center gap-4">
              <div className="hidden lg:block">
                <PropertiesNav statisticsData={statisticsData} />
              </div>
              <div
                key="separator"
                className="bg-border h-4 w-px align-middle"
              />
              <Button variant="ghost" size="icon" aria-label="Add new property">
                <PlusCircle className="text-muted-foreground h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Open folder">
                <Folder className="text-muted-foreground h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Navigation sits here */}
        </header>
        <div className="lg:hidden">
          <PropertiesNavMobile />
        </div>
        <div>
          {/* Controls Section: Search, Filters, and View Toggles */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Search Input with both left and right icons */}
              <div className="relative">
                <EnhancedInput
                  placeholder="Search properties..."
                  leftElement={<MapPin className="h-5 w-5 text-red-500" />}
                  rightElement={
                    <Search className="text-muted-foreground h-4 w-4" />
                  }
                />
              </div>
              {/* Filter button now uses standard outline style */}
              <Button
                variant="outline"
                className="bg-background flex h-10 w-10 items-center justify-center p-0"
                aria-label="Filter properties"
              >
                <Filter className="text-muted-foreground h-5 w-5" />
              </Button>
            </div>
            {/* View Mode Toggle */}
            <ToggleGroup
              type="single"
              defaultValue={view}
              onValueChange={setView}
              variant="outline"
              className={cn("bg-background h-10", { hidden: !isDesktop })}
            >
              <ToggleGroupItem
                value="list"
                aria-label="Switch to list view"
                className="data-[state=on]:text-primary px-3"
              >
                <List className="h-5 w-5" />
              </ToggleGroupItem>
              <ToggleGroupItem
                value="grid"
                aria-label="Switch to grid view"
                className="data-[state=on]:text-primary px-3"
              >
                <LayoutGrid className="h-5 w-5" />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>

        {/* The dynamic content of the page is rendered here */}
      </div>

      <div>
        <Outlet context={{ statisticsData }} />
      </div>
    </div>
  );
}
