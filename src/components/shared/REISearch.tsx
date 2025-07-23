// src/components/REISearch.tsx

import * as React from "react";
import { BedDouble, Bath, SquareArrowOutUpRight, SearchIcon, MapPin, Shield, CheckSquare, ToyBrick } from "lucide-react";

import MobileLogo from '@/assets/images/homedipo_icon.svg'; // Assuming you have this asset
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { EnhancedInput } from "./EnhancedInput"; // Assuming this component exists
import { useDebounce } from "@/hooks/useDebounce"; // Assuming this hook exists
import { UserCard } from "./UserCard";
import { ExpertiseBadge } from "./ExpertiseBadge";

// --- TYPE DEFINITIONS for different result types ---
interface Person {
    id: string;
    type: 'person';
    name: string;
    location: string;
    connection: '1st' | '2nd' | '3rd';
    tag: string;
    icon: React.ElementType; // For custom icons
    iconColor: string;
    avatarUrl: string;
}

interface Property {
    id: string;
    type: 'property';
    address: string;
    city: string;
    state: string;
    zip: string;
    price: number;
    beds: number;
    baths: number;
    sqft: number;
    imageUrl: string;
}

type SearchResult = Person | Property;

// --- MOCK DATA & API ---
// This mock data now includes both people and properties
const mockData: SearchResult[] = [
    { id: "p1", type: 'person', name: "James Anderson", location: "Denver, CO", connection: '1st', tag: "Acquisition", icon: Shield, iconColor: "text-red-500", avatarUrl: `https://i.pravatar.cc/150?u=p1` },
    { id: "p2", type: 'person', name: "James Bennett", location: "Denver, CO", connection: '1st', tag: "Acquisition", icon: ToyBrick, iconColor: "text-purple-500", avatarUrl: `https://i.pravatar.cc/150?u=p2` },
    { id: "p3", type: 'person', name: "James Carter", location: "Denver, CO", connection: '1st', tag: "Lender", icon: CheckSquare, iconColor: "text-gray-500", avatarUrl: `https://i.pravatar.cc/150?u=p3` },
    { id: "p4", type: 'person', name: "James Parker", location: "Denver, CO", connection: '2nd', tag: "Disposition", icon: ToyBrick, iconColor: "text-green-500", avatarUrl: `https://i.pravatar.cc/150?u=p4` },
    { id: "1", type: 'property', address: "420 W Main St", city: "Mesa", state: "AZ", zip: "85201", price: 450000, beds: 2, baths: 2, sqft: 2230, imageUrl: "https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" },
    { id: "2", type: 'property', address: "4200 N Ocean Dr", city: "Riviera Beach", state: "FL", zip: "33404", price: 450000, beds: 2, baths: 2, sqft: 2230, imageUrl: "https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" },
];

// This function now searches a mixed list of data.
const fetchGeneralData = async (query: string): Promise<SearchResult[]> => {
    console.log(`Searching for: "${query}"`);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate delay

    if (!query) return [];

    const lowercasedQuery = query.toLowerCase();
    return mockData.filter(item => {
        if (item.type === 'person') {
            return item.name.toLowerCase().includes(lowercasedQuery);
        }
        if (item.type === 'property') {
            return item.address.toLowerCase().includes(lowercasedQuery) || item.city.toLowerCase().includes(lowercasedQuery);
        }
        return false;
    });
};

// --- CUSTOM HOOKS --- (Assuming these are in your project)
const useOnClickOutside = (ref: React.RefObject<HTMLElement>, callback: () => void) => {
    React.useEffect(() => {
        const listener = (event: MouseEvent | TouchEvent) => {
            if (!ref.current || ref.current.contains(event.target as Node)) return;
            callback();
        };
        document.addEventListener("mousedown", listener);
        document.addEventListener("touchstart", listener);
        return () => {
            document.removeEventListener("mousedown", listener);
            document.removeEventListener("touchstart", listener);
        };
    }, [ref, callback]);
};

// --- RESULT ITEM SUB-COMPONENTS ---

const PersonResultItem: React.FC<{ person: Person }> = ({ person }) => (
    <div className="flex flex-wrap items-center justify-between">

        <UserCard connection={person.connection} email="" expertise={[person.tag]} name={person.name} location={person.location}  profilePicture={person.avatarUrl} />
        <div>
            <ExpertiseBadge expertise={person.tag}/>
        </div>
    </div>
);

const PropertyResultItem: React.FC<{ property: Property }> = ({ property }) => (
    <div className="flex flex-col items-start md:flex-row md:items-center justify-between">
        <div className="flex items-center space-x-4">
            <Avatar className="h-16 w-16 rounded-md">
                <AvatarImage src={property.imageUrl} alt={property.address} />
                <AvatarFallback>{property.city.substring(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <p className="">{property.address}, {property.city}, {property.state}</p>
                <div className="flex items-center flex-wrap space-x-4 text-sm text-gray-500 mt-1">
                    <span className="flex items-center"><BedDouble className="w-4 h-4 mr-1 text-[#F97C00]" /> {property.beds} Bed</span>
                    <span className="flex items-center"><Bath className="w-4 h-4 mr-1 text-[#005CE6]" /> {property.baths} Baths</span>
                    <span className="flex items-center"><SquareArrowOutUpRight className="w-4 h-4 mr-1 text-[#22973F]" /> {property.sqft.toLocaleString()} sqft</span>
                </div>
            </div>
        </div>
        <div className="text-right">
            <p className="font-bold text-lg ">${property.price.toLocaleString()}</p>
        </div>
    </div>
);


// --- THE MAIN COMPONENT ---
export const REISearch = () => {
    const [searchQuery, setSearchQuery] = React.useState("");
    const [results, setResults] = React.useState<SearchResult[]>([]);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isFocused, setIsFocused] = React.useState(false);

    const debouncedSearchQuery = useDebounce(searchQuery, 300);
    const searchContainerRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (debouncedSearchQuery) {
            setIsLoading(true);
            setResults([]);
            fetchGeneralData(debouncedSearchQuery).then(data => {
                setResults(data);
                setIsLoading(false);
            });
        } else {
            setResults([]);
            setIsLoading(false);
        }
    }, [debouncedSearchQuery]);

    useOnClickOutside(searchContainerRef, () => setIsFocused(false));

    const showResultsPopup = isFocused && (results.length > 0 || isLoading);

    return (
        <div className="relative w-full max-w-lg mx-auto" ref={searchContainerRef}>
            <div className="relative">
                <EnhancedInput
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    rightElement={<SearchIcon />}
                    leftElement={<img src={MobileLogo} className='w-auto h-5' />}
                    showLeftSeparator
                    placeholder='Search for People or Properties...'
                />
            </div>

            {showResultsPopup && (
                <div className="md:absolute top-full mt-1 w-full z-50">
                    <Card className="shadow-2xl py-2 rounded-none border-border overflow-scroll max-h-[70vh] bg-card">
                        <CardContent className="p-0">
                            {isLoading && <div className="p-4 text-center text-muted-foreground">Loading...</div>}
                            {!isLoading && results.length === 0 && debouncedSearchQuery && (
                                <div className="p-4 text-center text-muted-foreground">No results found.</div>
                            )}
                            <ul className="divide-y divide-border">
                                {results.map((item) => (
                                    <li key={item.id} className="p-2 hover:bg-accent cursor-pointer">
                                        {item.type === 'person' && <PersonResultItem person={item} />}
                                        {item.type === 'property' && <PropertyResultItem property={item} />}
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};