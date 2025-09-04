export interface UserBuyer {
  buyerID?: string; // rangeKey, auto-generated if not provided
  userID: string; // hashKey, required
  firstName: string; // required, default: ""
  lastName: string; // required, default: ""
  email?: string; // optional, default: ""
  phoneNumber?: string; // optional, default: ""
  createdAt?: Date; // added automatically by timestamps
  updatedAt?: Date; // added automatically by timestamps
}

export interface CreateUserBuyer {
  firstName: string; // required, default: ""
  lastName: string; // required, default: ""
  email?: string; // optional, default: ""
  phoneNumber?: string; // optional, default: ""
}
export interface CreateUserBuyers {
  buyers: CreateUserBuyer[];
}

export interface BuyerBuyBox {
  buyBoxID: string; // UUID (rangeKey, default generated)
  stateID: string; // hashKey
  buyerID: string; // indexed
  address: string; // required
  dealType: string; // required
  city?: string; // optional, default ""
  state: string; // required
  county?: string; // optional, default ""
  zipcode?: string; // optional, default ""
  createdAt?: Date; // from timestamps: true
  updatedAt?: Date; // from timestamps: true
}

export interface CreateBuyerBuyBox {
  dealType: string; // e.g. "cash"
  propertyType: string; // e.g. "multi-family"
  yearBuiltMin?: string; // optional (could be a number if you prefer)
  bedsMin?: string; // optional
  bathsMin?: string; // optional
  rehabLevels: string[]; // e.g. ["light"]
  exitStrategies: string[]; // e.g. ["co-living"]
  hoa: string; // e.g. "any"
  occupancy: string; // e.g. "any"
  conditions: {
    fireDamaged: boolean;
    floodDamaged: boolean;
    solarPanels: boolean;
    swimmingPool: boolean;
    floodZone: boolean;
    foundationIssues: boolean;
  };
  buyerID: string; // UUID reference to buyer
  locations: string[]; // e.g. ["Brooklyn, NY 11235", ...]
}
}


export interface BuyerBuyBox {
  buyBoxID: string;              // UUID (rangeKey, default generated)
  stateID: string;               // hashKey
  buyerID: string;               // indexed
  address: string;               // required
  dealType: string;              // required
  city?: string;                 // optional, default ""
  state: string;                 // required
  county?: string;               // optional, default ""
  zipcode?: string;              // optional, default ""
  createdAt?: Date;              // from timestamps: true
  updatedAt?: Date;              // from timestamps: true
}
