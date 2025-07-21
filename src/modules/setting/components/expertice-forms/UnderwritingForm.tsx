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
import { underwritingSchema, underwritingFormOptionsData, type TUnderwritingSchema } from "@/lib/schema/experticeSchema"
import { ExperticeSideText } from "./ExperticeSideText"

export function UnderwritingForm() {
    const form = useForm<TUnderwritingSchema>({
        resolver: zodResolver(underwritingSchema),
        defaultValues: {
            underwriting_fam_type: "single_family",
            underwriting_deal_type: "cash",
            underwriting_mls: "on_market",
            underwriting_experience: "1",
            underwriting_willing_to_join_venture: false,
        },
    });

    function onSubmit(data: TUnderwritingSchema) {
        console.log("Underwriting Form Submitted:", data);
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
                            name="underwriting_fam_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="Type"
                                    required={true}
                                    options={underwritingFormOptionsData.underwriting_fam_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="underwriting_deal_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="Deal Type"
                                    required={true}
                                    options={underwritingFormOptionsData.underwriting_deal_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="underwriting_mls"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="MLS"
                                    required={true}
                                    options={underwritingFormOptionsData.underwriting_mls.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormSelectField
                            control={form.control}
                            name="underwriting_experience"
                            label="Experience"
                            required={true}
                            placeholder="Select Experience (Years)"
                            options={underwritingFormOptionsData.underwriting_experience.options}
                        />

                        <FormToggleField
                            control={form.control}
                            name="underwriting_willing_to_join_venture"
                            label="Willing to Joint Venture"
                        />
                    </form>
                </Form>
            </div>
        </SettingSection>
    );
}