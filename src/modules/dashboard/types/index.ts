export interface Property {
    id: string;
    address: string;
    price: number;
    beds: number;
    baths: number;
    sqft: number;
    image: string;
    paymentType: 'Cash' | 'Creative';
    sharedWith: string[];
    addedDate: string;
}

export interface PropertyTab {
    id: string;
    label: string;
    count: number;
    active: boolean;
}

export interface DashboardData {
    propertyTabs: PropertyTab[];
    properties: Property[];
}
