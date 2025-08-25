export interface BuyBoxCriteria {
    propertyType: string;
    beds: string;
    sqft: string;
    priceRange: string;
    baths: string;
    parking: string;
    timeline: string;
    built: string;
    occupancy: string;
}

export interface BuyBoxStrategy {
    exitStrategies: string[];
    rehabLevel: string;
    financing: string;
}

export interface BuyBox {
    city: string;
    state: string;
    status: 'active' | 'pending' | 'inactive';
    priceRange: string;
    criteria: BuyBoxCriteria;
    strategy: BuyBoxStrategy;
}

export interface LocationData {
    location: string;
    buyBoxCount: number;
    buyBoxes: BuyBox[];
}

export interface BuyerMetrics {
    currentBudget: string;
    buyBoxes: number;
    active: number;
    matchRate: string;
}

export interface BuyerProfile {
    name: string;
    avatar: string;
    location: string;
    phone: string;
    email: string;
    metrics: BuyerMetrics;
}
