export interface User {
    id: string;
    name: string;
    avatar?: string;
    location: string;
    role: string;
    connectionDegree: '1st' | '2nd' | '3rd';
}

export interface MutualConnection {
    id: string;
    name: string;
    avatar?: string;
}

export interface ConnectionRequest {
    id: string;
    user: User;
    timestamp: string;
    status: 'pending' | 'accepted' | 'declined';
    mutualConnections: MutualConnection[];
    message?: string;
}

export interface ConnectionSuggestion {
    id: string;
    user: User;
    mutualConnections: MutualConnection[];
    reason?: string;
}

export interface ConnectionSummary {
    pending: number;
    accepted: number;
    declined: number;
    suggestions: number;
}

export interface ConnectionData {
    requests: ConnectionRequest[];
    suggestions: ConnectionSuggestion[];
    summary: ConnectionSummary;
}


