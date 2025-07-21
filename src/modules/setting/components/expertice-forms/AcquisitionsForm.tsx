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
import { acquisitionsSchema, acquisitionsFormOptionsData, type TAcquisitionsSchema } from "@/lib/schema/experticeSchema"
import { ExperticeSideText } from "@/modules/setting/components/expertice-forms/ExperticeSideText"

export  function AcquisitionsForm() {
    const form = useForm<TAcquisitionsSchema>({
        resolver: zodResolver(acquisitionsSchema),
        defaultValues: {
            acquisitions_role: "acquisitions_manager",
            acquisitions_prop_type: [],
            acquisitions_seller_situations: [],
            acquisitions_deal_type: [],
            acquisitions_skill_set: [],
            acquisitions_experience: "1",
            acquisitions_willing_to_join_venture: false,
        },
    });

    function onSubmit(data: TAcquisitionsSchema) {
        console.log("Acquisitions Form Submitted:", data);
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
                            name="acquisitions_role"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="Select Role"
                                    required={true}
                                    options={acquisitionsFormOptionsData.acquisitions_role.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="acquisitions_prop_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Property Type"
                                    required={true}
                                    options={acquisitionsFormOptionsData.acquisitions_prop_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="acquisitions_seller_situations"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Seller Situations"
                                    required={true}
                                    options={acquisitionsFormOptionsData.acquisitions_seller_situations.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="acquisitions_deal_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Deal Type"
                                    required={true}
                                    options={acquisitionsFormOptionsData.acquisitions_deal_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="acquisitions_skill_set"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Skillset"
                                    required={true}
                                    options={acquisitionsFormOptionsData.acquisitions_skill_set.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormSelectField
                            control={form.control}
                            name="acquisitions_experience"
                            label="Experience"
                            required={true}
                            placeholder="Select Experience (Years)"
                            options={acquisitionsFormOptionsData.acquisitions_experience.options}
                        />

                        <FormToggleField
                            control={form.control}
                            name="acquisitions_willing_to_join_venture"
                            label="Willing to Joint Venture"
                        />
                    </form>
                </Form>
            </div>
        </SettingSection>
    );
}