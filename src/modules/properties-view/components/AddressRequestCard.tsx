import React from "react";
import OfferCard from "./OfferCard";

interface AddressRequestCardProps {
  userId: string;
  name: string;
  location: string;
  profilePicture?: string;
  connection?: string;
}

export const AddressRequestCard: React.FC<AddressRequestCardProps> = ({
  userId,
  name,
  location,
  profilePicture,
  connection,
}) => {
  return (
    <OfferCard
      userId={userId}
      name={name}
      location={location}
      profilePicture={profilePicture}
      connection={connection}
      isAddressRequest={true}
    />
  );
};

export default AddressRequestCard;
