"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

// --- Shadcn UI Component Imports ---
import { Form, FormField } from "@/components/ui/form"

import { FormOptionGroup } from "@/modules/setting/components/FormOptionGroup" // Import our new component
import { leadGeneratorSchema, leadGeneratorFormOptionsData, type TLeadGeneratorSchema } from "@/lib/schema/experticeSchema" // Adjust path if needed 
import { FormSelectField } from "@/modules/setting/components/FormSelectField"
import { FormToggleField } from "@/modules/setting/components/FormToggleField"
import SettingSection from "@/modules/setting/components/SettingSection"
import { ExperticeSideText } from "./ExperticeSideText"


export  function LeadGeneratorForm() {
    const form = useForm<TLeadGeneratorSchema>({
        resolver: zodResolver(leadGeneratorSchema),
        defaultValues: {
            strategy_type: "outbound",
            marketing_channels: ["sms", "cold_call", "seo", "tiktok"],
            property_type: ["single_family", "condo_town_house", "mobile_home", "mobile_home_parks"],
            deal_type: ["cash", "creative"],
            mls: "on_market",
            lead_generator_experience: "1",
            lead_generator_willing_to_join_venture: false,
        },
    });

    function onSubmit(data: TLeadGeneratorSchema) {
        console.log("Lead Generator Form Submitted:", data);
        alert("Form submitted successfully! Check the console for the data.");
    }

    return (

        <SettingSection>
            <ExperticeSideText />
            <div className="">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        {/* All the complexity is now hidden inside FormOptionGroup */}
                        <FormField
                            control={form.control}
                            name="strategy_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="Marketing Strategy *"
                                    options={leadGeneratorFormOptionsData.strategy_type.options}
                                    field={field}
                                />
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="marketing_channels"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Marketing Channels *"
                                    options={leadGeneratorFormOptionsData.marketing_channels.options}
                                    field={field}
                                />
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="property_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Property Type *"
                                    options={leadGeneratorFormOptionsData.property_type.options}
                                    field={field}
                                />
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="deal_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Deal Type *"
                                    options={leadGeneratorFormOptionsData.deal_type.options}
                                    field={field}
                                />
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="mls"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="MLS *"
                                    options={leadGeneratorFormOptionsData.mls.options}
                                    field={field}
                                />
                            )}
                        />
                        <FormSelectField
                            control={form.control}
                            name="lead_generator_experience"
                            label="Experience"
                            className="w-auto md:w-52"
                            placeholder="Select Experience (Years)"
                            options={leadGeneratorFormOptionsData.lead_generator_experience.options}
                        />
                        <FormToggleField
                            control={form.control}
                            name="lead_generator_willing_to_join_venture"
                            label="Willing to Joint Venture"
                        />
                    </form>
                </Form>
            </div>
        </SettingSection>
    );
}