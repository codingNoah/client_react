export interface User {
    id: string;
    name: string;
    avatar?: string;
    location: string;
    role: string;
    connectionDegree: '1st' | '2nd' | '3rd';
}

export interface AddressRequest {
    id: string;
    requester: User;
    requestPrice: string;
    timestamp: string;
    status: 'pending' | 'accepted' | 'declined' | 'completed';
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
    addressRequests: AddressRequest[];
}

export interface AddressRequestsSummary {
    pending: number;
    accepted: number;
    declined: number;
    completed: number;
}

export interface PropertyAddressRequestsData {
    property: Property;
    addressRequestsSummary: AddressRequestsSummary;
    isExpanded: boolean;
}

