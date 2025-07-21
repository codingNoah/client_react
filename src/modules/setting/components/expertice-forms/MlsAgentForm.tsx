"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

// --- Shadcn UI Component Imports ---
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"

// --- Custom Component and Data Imports ---
import { FormOptionGroup } from "@/modules/setting/components/FormOptionGroup"
import { FormSelectField } from "@/modules/setting/components/FormSelectField"
import { FormToggleField } from "@/modules/setting/components/FormToggleField"
import SettingSection from "@/modules/setting/components/SettingSection"
import { mlsAgentSchema, mlsAgentFormOptionsData, type TMlsAgentSchema } from "@/lib/schema/experticeSchema"
import { EnhancedInput } from "@/components/shared/EnhancedInput"
import { IdCard } from "lucide-react"
import { ExperticeSideText } from "./ExperticeSideText"

export  function MlsAgentForm() {
    const form = useForm<TMlsAgentSchema>({
        resolver: zodResolver(mlsAgentSchema),
        defaultValues: {
            mls_license: "",
            mls_agent_land_type: "residential",
            mls_agent_deal_type: "cash",
            mls_agent_mls: "on_market",
            mls_agent_experience: "1",
            mls_agent_willing_to_join_venture: false,
        },
    });

    function onSubmit(data: TMlsAgentSchema) {
        console.log("MLS Agent Form Submitted:", data);
        alert("Form submitted successfully! Check the console for the data.");
    }

    return (
        <SettingSection>
            {/* Left-hand descriptive column */}
            <ExperticeSideText />
            {/* Right-hand form column */}
            <div className="">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <FormField
                            control={form.control}
                            name="mls_license"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Agent License(s)</FormLabel>
                                    <FormControl>
                                        <EnhancedInput placeholder="Enter license number" {...field} showLeftSeparator leftElement={<IdCard />} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="mls_agent_land_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="Land Type"
                                    required={true}
                                    options={mlsAgentFormOptionsData.mls_agent_land_type.options}
                                    field={field}
                                />
                            )}
                        />



                        <FormField
                            control={form.control}
                            name="mls_agent_deal_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="Deal Type"
                                    required={true}
                                    options={mlsAgentFormOptionsData.mls_agent_deal_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="mls_agent_mls"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="MLS"
                                    required={true}
                                    options={mlsAgentFormOptionsData.mls_agent_mls.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormSelectField
                            control={form.control}
                            name="mls_agent_experience"
                            label="Experience"
                            required={true}
                            placeholder="Select Experience (Years)"
                            options={mlsAgentFormOptionsData.mls_agent_experience.options}
                        />

                        <FormToggleField
                            control={form.control}
                            name="mls_agent_willing_to_join_venture"
                            label="Willing to Joint Venture"
                        />
                    </form>
                </Form>
            </div>
        </SettingSection>
    );
}