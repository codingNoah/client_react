import React, { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import AddressRequestCard from "./AddressRequestCard";
import mariaImage from "@/assets/maria.jpg";

// Sample data for address requests
const sampleAddressRequests = [
  {
    id: 1,
    userId: "user1",
    name: "Peter Jones",
    location: "New York, NY",
    profilePicture: mariaImage,
    connection: "2nd connection"
  },
  {
    id: 2,
    userId: "user2",
    name: "Ronald Richards",
    location: "New York, NY",
    profilePicture: mariaImage,
    connection: "2nd connection"
  },
  {
    id: 3,
    userId: "user3",
    name: "Savannah Nguyen",
    location: "New York, NY",
    profilePicture: mariaImage,
    connection: "2nd connection"
  },
  {
    id: 4,
    userId: "user4",
    name: "Wade Warren",
    location: "New York, NY",
    profilePicture: mariaImage,
    connection: "2nd connection"
  },
  {
    id: 5,
    userId: "user5",
    name: "Ralph Edwards",
    location: "New York, NY",
    profilePicture: mariaImage,
    connection: "2nd connection"
  },
  {
    id: 6,
    userId: "user6",
    name: "Brooklyn Simmons",
    location: "New York, NY",
    profilePicture: mariaImage,
    connection: "2nd connection"
  },
  {
    id: 7,
    userId: "user7",
    name: "Courtney Henry",
    location: "New York, NY",
    profilePicture: mariaImage,
    connection: "2nd connection"
  },
  {
    id: 8,
    userId: "user8",
    name: "Guy Hawkins",
    location: "New York, NY",
    profilePicture: mariaImage,
    connection: "2nd connection"
  }
];

export const AddressRequestsContent: React.FC = () => {
  const [autoApprove, setAutoApprove] = useState(true);
  const [minPoints, setMinPoints] = useState("100");

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Controls - Only show for Address Request tab */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-3 sm:space-y-0 bg-muted/50 dark:bg-muted/20 p-3 lg:p-4 rounded-lg">
        <div className="flex items-center space-x-2">
          <Label htmlFor="auto-approve" className="text-sm font-medium text-foreground">
            Auto Approve
          </Label>
          <Switch
            id="auto-approve"
            checked={autoApprove}
            onCheckedChange={setAutoApprove}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Label className="text-sm font-medium text-foreground">Min. Points:</Label>
          <div className="flex space-x-1">
            {["0", "100", "1000"].map((point) => (
              <button
                key={point}
                onClick={() => setMinPoints(point)}
                className={`px-2 lg:px-3 py-1.5 text-xs lg:text-sm font-medium rounded-md transition-colors ${
                  minPoints === point
                    ? "bg-background text-blue-600 border border-blue-600"
                    : "bg-background text-muted-foreground border border-border hover:bg-muted/50"
                }`}
              >
                {point}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cards Grid - Responsive grid layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
        {sampleAddressRequests.map((request) => (
          <AddressRequestCard
            key={request.id}
            userId={request.userId}
            name={request.name}
            location={request.location}
            profilePicture={request.profilePicture}
            connection={request.connection}
          />
        ))}
      </div>
    </div>
  );
};

export default AddressRequestsContent;
