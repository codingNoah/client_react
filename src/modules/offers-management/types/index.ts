export interface User {
    id: string;
    name: string;
    avatar?: string;
    location: string;
    role: string;
    connectionDegree: '1st' | '2nd' | '3rd';
}

export interface Offer {
    id: string;
    buyer: User;
    offerPrice: string;
    timestamp: string;
    status: 'pending' | 'countered' | 'declined' | 'accepted';
    originalPrice?: string;
    counterPrice?: string;
    message?: string;
}

export interface Property {
    id: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    price: string;
    image: string;
    status: 'published' | 'draft' | 'pending';
    offers: Offer[];
}

export interface OffersSummary {
    pending: number;
    countered: number;
    declined: number;
    accepted: number;
}

export interface PropertyOffersData {
    property: Property;
    offersSummary: OffersSummary;
    isExpanded: boolean;
}
