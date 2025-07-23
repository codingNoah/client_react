"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

// --- Shadcn UI Component Imports ---
import { Form, FormField } from "@/components/ui/form"

// --- Custom Component and Data Imports ---
import { FormOptionGroup } from "@/modules/setting/components/FormOptionGroup"
import { FormSelectField } from "@/modules/setting/components/FormSelectField"
import { FormToggleField } from "@/modules/setting/components/FormToggleField"
import SettingSection from "@/modules/setting/components/SettingSection"
import { dispositionsSchema, dispositionsFormOptionsData, type TDispositionsSchema } from "@/lib/schema/experticeSchema"
import { ExperticeSideText } from "./ExperticeSideText"

export  function DispositionsForm() {
    const form = useForm<TDispositionsSchema>({
        resolver: zodResolver(dispositionsSchema),
        defaultValues: {
            dispositions_role: "dispositions_manager",
            dispositions_prop_type: [],
            dispositions_buyer_type: [],
            dispositions_dispo_strategy: [],
            dispositions_experience: "1",
            dispositions_willing_to_join_venture: false,
        },
    });

    function onSubmit(data: TDispositionsSchema) {
        console.log("Dispositions Form Submitted:", data);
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
                            name="dispositions_role"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="Select Role"
                                    required={true}
                                    options={dispositionsFormOptionsData.dispositions_role.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="dispositions_prop_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Property Type"
                                    required={true}
                                    options={dispositionsFormOptionsData.dispositions_prop_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="dispositions_buyer_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Buyer Types / Exit Strategies"
                                    required={true}
                                    options={dispositionsFormOptionsData.dispositions_buyer_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="dispositions_dispo_strategy"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Dispo Strategy & Skills"
                                    required={true}
                                    options={dispositionsFormOptionsData.dispositions_dispo_strategy.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormSelectField
                            control={form.control}
                            name="dispositions_experience"
                            label="Experience"
                            required={true}
                            placeholder="Select Experience (Years)"
                            options={dispositionsFormOptionsData.dispositions_experience.options}
                        />

                        <FormToggleField
                            control={form.control}
                            name="dispositions_willing_to_join_venture"
                            label="Willing to Joint Venture"
                        />
                    </form>
                </Form>
            </div>
        </SettingSection>
    );
}