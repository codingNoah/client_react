// Types for the Comps API based on OpenAPI spec

export type CompType = "sold" | "long term rental" | "mid term rental" | "short term rental" | "affordable housing";
export type CompSource = "realtor" | "redfin" | "zillow" | "padsplit" | "affordable housing" | "airbnb";
export type ListingStatus = "for_sale" | "sold" | "pending" | "withdrawn" | "expired" | "off_market";
export type RunStatus = "running" | "completed" | "failed";

export interface Comp {
  pk: string;
  sk: string;
  propertyId: string;
  compType: CompType;
  source: CompSource;
  versionTs: number;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  county: string;
  neighborhood: string;
  subdivision: string;
  latitude: number;
  longitude: number;
  distanceFromSubject: number;
  bedrooms: number;
  bathrooms: number;
  squareFeet: number;
  lotSquareFeet: number;
  yearBuilt: number;
  stories: number | null;
  price: number;
  pricePerSqFt: number;
  medianPrice: number | null;
  realEstimate: number | null;
  listingStatus: ListingStatus;
  daysOnMarket: number;
  lastSoldDate: string | null;
  lastSoldPrice: number | null;
  displayImageUrl: string;  
  imageUrls: string[];
  displayImageS3Key: string;
  imageS3Keys: string[];
  compScore: number;
  scoreFactors: {
    amenities: number;
    condition: number;
    location: number;
    market_trend: number;
    price: number;
    size: number;
  };
  sourceId: string;
  sourceUrl: string;
  sourceData: {
    branding: Array<{
      Name: string;
      Type: string;
    }>;
    coming_soon_date: string;
    flags: {
      is_new_listing: boolean;
    };
    last_update_date: string;
    lead_attributes: {
      lead_type: string;
      opcity_lead_attributes: {
        CashbackEnabled: boolean;
        FlipTheMarketEnabled: boolean;
      };
      ready_connect_mortgage: {
        ShowContactALender: boolean;
        ShowVeteransUnited: boolean;
      };
      show_contact_an_agent: boolean;
    };
    list_date: string;
    listing_id: string;
    matterport: boolean;
    other_listings: {
      Rdc: Array<{
        ListingID: string;
        Primary: boolean;
        Status: string;
      }>;
    };
    permalink: string;
    primary: boolean;
    products: {
      brand_name: string;
      products: string[];
    };
    source: {
      agents: Array<Record<string, any>>;
      id: string;
      type: string;
    };
    tags: string[];
    tax_record: {
      public_record_id: string;
    };
  };
  propertyDetails: {
    propertyType: string;
    garageType: string;
    yearBuilt: number;
    lotSquareFeet: number;
  };
  soldComp: any | null;
  midTermRental: any | null;
  shortTermRental: any | null;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CompsResponse {
  comps: Comp[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

export interface Run {
  runId: string;
  propertyId: string;
  compType: CompType;
  runTs: number;
  status: RunStatus;
  sourcesStarted: string[];
  sourcesSucceeded: string[];
  errorSummary?: Record<string, any>;
}

export interface RunsResponse {
  runs: Run[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

export interface CompsQueryParams {
  property_id: string;
  comp_type: CompType;
  source?: CompSource;
  limit?: number;
  offset?: number;
}

export interface RunsQueryParams {
  property_id: string;
  comp_type: CompType;
  limit?: number;
  offset?: number;
}

// Types for the generate comps endpoint
export interface SubjectProperty {
  address: string;
  propertyId: string;
  City: string;
  ZipCode: string;
  State: string;
  Street: string;
  Latitude: number;
  Longitude: number;
}

export interface GenerateCompsOptions {
  compType: CompType;
  sources?: CompSource[];
  radiusKm?: number;
  maxResultsPerSource?: number;
}

export interface GenerateCompsRequest {
  userId: string;
  subject: SubjectProperty;
  options: GenerateCompsOptions;
}

export interface GenerateCompsResponse {
  runId: string;
}

// Types for pin functionality
export interface PinCompRequest {
  pinned: boolean;
}

export interface PinCompParams {
  property_id: string;
  comp_type: CompType;
  address: string;
}

export interface PinnedCompsQueryParams {
  property_id: string;
  comp_type: CompType;
  limit?: number;
  offset?: number;
}
