import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import React from "react";
import { Link } from "react-router";

export function PropertySectionWrapper({
  children,
  title,
  className,
  viewAllLink,
}: {
  children: React.ReactNode;
  title?: string;
  className?: string;
  viewAllLink?: string;
}) {
  return (
    <Card className="flex w-full flex-col gap-4 p-2 shadow-none lg:p-4">
      <div className="flex items-center justify-between">
        <span className="font-semibold">{title || "Listed Properties"}</span>
        <Link to={viewAllLink || "/properties"}>
          <Button variant={"link"}>View All</Button>
        </Link>
      </div>
      <div className={cn("flex w-full flex-wrap gap-4", className)}>
        {children}
      </div>
    </Card>
  );
}
