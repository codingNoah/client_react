export interface CorePropertyType {
  propertyID: string; // uuid, rangeKey, required
  userID: string; // hashKey, required
  propertyStatus: "draft" | "published" | "archived" | "deleted"; // required
  dealType: "cash" | "creative"; // required
  creativeStructure?: "subject_to" | "hybrid" | "seller_financing";
  location: string; // required
  street: string; // required
  city: string; // required
  state: string; // required
  zipCode: string; // required
  propertyType?: string;
  yearBuilt?: string;
  bedrooms?: string;
  bathrooms?: string;
  propertySize?: number; // in sqft
  lotSize?: number; // in sqft
  images: Image[]; // images array
  propertyDetails: PropertyDetails;
  additionalInfo: AdditionalInfo;
  createdAt?: string; // auto-generated timestamp
  updatedAt?: string; // auto-generated timestamp
}

export interface Image {
  s3_key: string;
  order: string;
}

export interface PropertyDetails {
  apn?: string;
  hoaDuesFrequency?: string;
  hoaDues?: number;
  legalDescription?: string;
  subdivisionName?: string;
  waterType?: "municipal" | "well";
  wasteType?: "sewer" | "septic";
  electricSupply?: "yes" | "no";
}

export interface AdditionalInfo {
  interior: Interior;
  utilityDetails: UtilityDetails;
  others: Others;
}

export interface Interior {
  appliances?: string[];
  basement?: string;
  flooring?: string[];
}

export interface UtilityDetails {
  cooling?: string[];
  heating?: string[];
  heatingFuel?: string[];
}

export interface Others {
  indoorFeatures?: string[];
  exteriorMaterial?: string[];
  roofAge?: string;
  foundation?: string;
}

export interface PropertyDocuments {
  mortgageStatement: DocumentStructure[];
  additionalContract: DocumentStructure[];
  additionalLiens: DocumentStructure[];
  addendums: DocumentStructure[];
  amendments: DocumentStructure[];
  hoaAndCcr: DocumentStructure[];
  insurance: DocumentStructure[];
  jvAgreement: DocumentStructure[];
  sellerDisclosures: DocumentStructure[];
  inspectionReport: DocumentStructure[];
  countyTaxStatement: DocumentStructure[];
  nonDisclosureAgreement: DocumentStructure[];
  solar: DocumentStructure[];
  customDocuments: (DocumentStructure & { key: string; label: string })[];
}

export interface DocumentStructure {
  name?: string;
  url?: string;
  s3_key: string;
}
