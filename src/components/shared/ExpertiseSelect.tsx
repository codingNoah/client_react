"use client"

import * as React from "react"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select" // Adjust the import path based on your project structure
import { SelectItemIndicator } from "@radix-ui/react-select";
import { Radio } from "lucide-react";
import { cn } from "@/lib/utils";

// The data extracted from your HTML
const expertiseData = {
    "Deal Flow": [
        { "title": "Acquisitions", "value": "acquisition" },
        { "title": "Buyer / Investor", "value": "buyer" },
        { "title": "Dispositions", "value": "disposition" },
        { "title": "Integrator", "value": "integrator" },
        { "title": "Lead Generator", "value": "lead_generator" },
        { "title": "Underwriting", "value": "underwriting" }
    ],
    "Finance & Capital": [
        { "title": "Crowd-Funding & Syndications", "value": "crowd_funding_syndications" },
        { "title": "Gator Lender", "value": "lender" },
        { "title": "Hard Money Lender", "value": "hard_money_lender" },
        { "title": "Mortgage Lender", "value": "mortgage_lender" },
        { "title": "Private Money Lender", "value": "private_money_lender" },
        { "title": "Transactional Lender", "value": "transactional_lender" }
    ],
    "Transactions & Compliance": [
        { "title": "Real Estate Attorneys", "value": "real_estate_attorneys" },
        { "title": "Title & Escrow Services", "value": "title_escrow_services" },
        { "title": "Transaction Coordinator", "value": "transaction_coordinator" }
    ],
    "MLS Agents & Brokerage": [
        { "title": "Auction Specialist", "value": "auction_specialist" },
        { "title": "Realtor / MLS Agent", "value": "mls_agent" },
        { "title": "Real Estate Broker", "value": "real_estate_broker" }
    ],
    "Construction & Trades": [
        { "title": "Builder", "value": "builder" },
        { "title": "Carpenter", "value": "carpenter" },
        { "title": "Demolition Crew", "value": "demolition_crew" },
        { "title": "Electrician", "value": "electrician" },
        { "title": "Flooring Installer", "value": "flooring_installer" },
        { "title": "General Contractor", "value": "general_contractor" },
        { "title": "Handyman / Field Technician", "value": "handyman_field_technician" },
        { "title": "HVAC Technician", "value": "hvac_technician" },
        { "title": "Mason", "value": "mason" },
        { "title": "Painter", "value": "painter" },
        { "title": "Plumber", "value": "plumber" },
        { "title": "Rehab / Flip Contractor", "value": "rehab_flip_contractor" },
        { "title": "Roofer", "value": "roofer" },
        { "title": "Trash-Out / Junk Removal", "value": "trash_out_junk_removal" }
    ],
    "Operations & Management": [
        { "title": "CRM / Automation Specialist", "value": "crm_specialist" },
        { "title": "Data & Analytics / Market Researcher", "value": "data_analytics" },
        { "title": "HOA / Condo Management", "value": "hoa_condo_management" },
        { "title": "Leasing Agent / Leasing Coordinator", "value": "leasing_agent" },
        { "title": "Maintenance & Facilities Management", "value": "maintenance_facilities" },
        { "title": "Property Manager", "value": "property_manager" },
        { "title": "Virtual Assistant / Admin Support", "value": "virtual_assistant" }
    ]
};

// Define the types for the component's props
interface ExpertiseSelectProps {
    /** The current value of the selected expertise. */
    selectedValue?: string;
    className?: string;
    /** Function to call when a new expertise is selected. */
    onSelectChange: (value: string) => void;
}

export function ExpertiseSelect({ selectedValue, onSelectChange, className }: ExpertiseSelectProps) {
    return (
        <Select value={selectedValue} onValueChange={onSelectChange}>
            <SelectTrigger className={cn("w-full min-w-80 bg-muted", className)}>
                <SelectValue placeholder="Select an expertise..." />
            </SelectTrigger>
            <SelectContent>
                {Object.entries(expertiseData).map(([groupName, items]) => (
                    <SelectGroup key={groupName}>
                        <SelectLabel className="text-lg">{groupName}</SelectLabel>
                        {items.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                                {item.title}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                ))}
            </SelectContent>
        </Select>
    )
}