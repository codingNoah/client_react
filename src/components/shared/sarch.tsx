'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useDebounce } from '@/hooks/useDebounce';

// --- Type definition for search results
interface SearchResult {
    id: string;
    name: string;
    location: string;
    avatarUrl: string;
    category: 'Acquisitions' | 'Leasing';
    rank: '1st' | '2nd';
    // Add other properties as needed
}

// --- Mock API function (replace with your actual API call)
async function fetchSearchResults(query: string): Promise<SearchResult[]> {
    console.log(`Fetching results for: ${query}`);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    if (!query) return [];

    const allPeople = [
        { id: '1', name: 'James Anderson', location: 'Denver, CO', avatarUrl: '/avatars/james-anderson.png', category: 'Acquisitions', rank: '1st' },
        { id: '2', name: 'James Bennett', location: 'Denver, CO', avatarUrl: '/avatars/james-bennett.png', category: 'Acquisitions', rank: '1st' },
        { id: '3', name: 'James Mitchell', location: 'Denver, CO', avatarUrl: '/avatars/james-mitchell.png', category: 'Acquisitions', rank: '1st' },
        { id: '4', name: 'James Carter', location: 'Denver, CO', avatarUrl: '/avatars/james-carter.png', category: 'Acquisitions', rank: '1st' },
        { id: '5', name: 'James Parker', location: 'Denver, CO', avatarUrl: '/avatars/james-parker.png', category: 'Acquisitions', rank: '2nd' },
        { id: '6', name: 'James Sullivan', location: 'Denver, CO', avatarUrl: '/avatars/james-sullivan.png', category: 'Acquisitions', rank: '2nd' },
        { id: '7', name: 'James Hunter', location: 'Denver, CO', avatarUrl: '/avatars/james-hunter.png', category: 'Acquisitions', rank: '2nd' },
    ];

    return allPeople.filter(person =>
        person.name.toLowerCase().includes(query.toLowerCase())
    );
}


export function GlobalSearch() {
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const debouncedQuery = useDebounce(searchQuery, 300); // 300ms delay

    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (debouncedQuery) {
            setIsLoading(true);
            fetchSearchResults(debouncedQuery).then(data => {
                setResults(data);
                setIsLoading(false);
                setIsOpen(data.length > 0); // Show popover only if there are results
            });
        } else {
            setResults([]);
            setIsOpen(false);
        }
    }, [debouncedQuery]);

    const handleFocus = () => {
        if (searchQuery && results.length > 0) {
            setIsOpen(true);
        }
    };

    const handleBlur = () => {
        // A small delay to allow clicks on the popover content
        setTimeout(() => {
            if (!inputRef.current?.contains(document.activeElement)) {
                setIsOpen(false);
            }
        }, 100);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);
        if (!query) {
            setIsOpen(false);
        }
    };

    return (
        <div onBlur={handleBlur}>
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <div className="relative">
                        {/* Replace with your leftElement icon */}
                        <Input
                            ref={inputRef}
                            placeholder="Search for people or properties..."
                            value={searchQuery}
                            onChange={handleInputChange}
                            onFocus={handleFocus}
                            className="pl-10" // Padding for the left icon
                        />
                        {/* Replace with your SearchIcon */}
                    </div>
                </PopoverTrigger>
                <PopoverContent
                    className="w-[--radix-popover-trigger-width] p-0"
                    onOpenAutoFocus={(e) => e.preventDefault()} // Prevents focus stealing from input
                >
                    <Command shouldFilter={false}>
                        <CommandList>
                            {isLoading && <CommandEmpty>Loading...</CommandEmpty>}
                            {!isLoading && results.length === 0 && debouncedQuery && (
                                <CommandEmpty>No results found.</CommandEmpty>
                            )}
                            <CommandGroup heading="People">
                                {results.map(person => (
                                    <CommandItem
                                        key={person.id}
                                        value={person.name}
                                        onSelect={() => {
                                            console.log(`Selected: ${person.name}`);
                                            setIsOpen(false);
                                            setSearchQuery('');
                                        }}
                                    >
                                        <div className="flex items-center w-full">
                                            <Avatar className="h-8 w-8 mr-3">
                                                <AvatarImage src={person.avatarUrl} alt={person.name} />
                                                <AvatarFallback>{person.name.substring(0, 2)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <p className="font-medium">{person.name}</p>
                                                <p className="text-sm text-muted-foreground">{person.location}</p>
                                            </div>
                                            {/* Placeholder for rank and category */}
                                            <div className="flex items-center space-x-2">
                                                <span className="text-xs text-muted-foreground">{person.rank}</span>
                                                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">{person.category}</span>
                                            </div>
                                        </div>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
    );
}