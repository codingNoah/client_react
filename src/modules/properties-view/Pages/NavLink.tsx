import { Badge } from "@/components/ui/badge";
import React from "react";
import { Link, useLocation } from "react-router";
import { cn } from "@/lib/utils"; // Assumes you have the cn utility from shadcn/ui

interface PropertiesNavLinkProps {
  count: number;
  path: string;
  name: string;
}

const NavLink: React.FC<PropertiesNavLinkProps> = ({ count, path, name }) => {
  const { pathname } = useLocation();

  return (
    <Link
      key={path}
      to={path!}
      className={cn(
        "relative text-sm font-medium transition-colors",
        pathname === path ? "" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {name}
      {count !== undefined && (
        <Badge
          variant="secondary"
          className={cn("ml-2", {
            "bg-accent text-accent-foreground": pathname === path,
          })}
        >
          {count}
        </Badge>
      )}
      {pathname === path && (
        <div className="bg-primary absolute right-0 -bottom-2 left-0 h-0.25" />
      )}
    </Link>
  );
};

export default NavLink;
