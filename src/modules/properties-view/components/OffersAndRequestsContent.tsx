import React from "react";
import OfferCard from "./OfferCard";
import mariaImage from "@/assets/maria.jpg";

// Sample data for offers
const sampleOffers = [
  {
    id: 1,
    userId: "user1",
    name: "Maria Jones",
    location: "New York, NY",
    profilePicture: mariaImage,
    offerAmount: "$150,200",
    connection: "2nd connection"
  },
  {
    id: 2,
    userId: "user2",
    name: "Ronald Richards",
    location: "New York, NY",
    profilePicture: mariaImage,
    offerAmount: "$145,000",
    connection: "1st connection"
  },
  {
    id: 3,
    userId: "user3",
    name: "Savannah Nguyen",
    location: "New York, NY",
    profilePicture: mariaImage,
    offerAmount: "$148,500",
    connection: "3rd connection"
  },
  {
    id: 4,
    userId: "user4",
    name: "Wade Warren",
    location: "New York, NY",
    profilePicture: mariaImage,
    offerAmount: "$142,800",
    connection: "2nd connection"
  },
  {
    id: 5,
    userId: "user5",
    name: "Ralph Edwards",
    location: "New York, NY",
    profilePicture: mariaImage,
    offerAmount: "$147,200",
    connection: "1st connection"
  },
  {
    id: 6,
    userId: "user6",
    name: "Brooklyn Simmans",
    location: "New York, NY",
    profilePicture: mariaImage,
    offerAmount: "$144,500",
    connection: "2nd connection"
  },
  {
    id: 7,
    userId: "user7",
    name: "Courtney Henry",
    location: "New York, NY",
    profilePicture: mariaImage,
    offerAmount: "$146,800",
    connection: "3rd connection"
  },
  {
    id: 8,
    userId: "user8",
    name: "Guy Hawkins",
    location: "New York, NY",
    profilePicture: mariaImage,
    offerAmount: "$143,200",
    connection: "1st connection"
  }
];

export const OffersContent: React.FC = () => {
  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Cards Grid - Responsive grid layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
        {sampleOffers.map((offer) => (
          <OfferCard
            key={offer.id}
            userId={offer.userId}
            name={offer.name}
            location={offer.location}
            profilePicture={offer.profilePicture}
            offerAmount={offer.offerAmount}
            connection={offer.connection}
          />
        ))}
      </div>
    </div>
  );
};

export default OffersContent;
