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
import { lenderSchema, lenderFormOptionsData, type TLenderSchema } from "@/lib/schema/experticeSchema"
import { ExperticeSideText } from "./ExperticeSideText"

export  function LenderForm() {
    const form = useForm<TLenderSchema>({
        resolver: zodResolver(lenderSchema),
        defaultValues: {
            lenders_loan_type: "hard_money_lender",
            lenders_deal_type: "cash",
            lenders_mls: "on_market",
            lenders_experience: "1",
            lenders_willing_to_join_venture: false,
        },
    });

    function onSubmit(data: TLenderSchema) {
        console.log("Lender Form Submitted:", data);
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

                        <FormSelectField
                            control={form.control}
                            name="lenders_loan_type"
                            label="Loan Type"
                            required={true}
                            placeholder="Select Loan Type"
                            options={lenderFormOptionsData.lenders_loan_type.options}
                        />

                        <FormField
                            control={form.control}
                            name="lenders_deal_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="Deal Type"
                                    required={true}
                                    options={lenderFormOptionsData.lenders_deal_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="lenders_mls"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="MLS"
                                    required={true}
                                    options={lenderFormOptionsData.lenders_mls.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormSelectField
                            control={form.control}
                            name="lenders_experience"
                            label="Experience"
                            required={true}
                            placeholder="Select Experience (Years)"
                            options={lenderFormOptionsData.lenders_experience.options}
                        />

                        <FormToggleField
                            control={form.control}
                            name="lenders_willing_to_join_venture"
                            label="Willing to Joint Venture"
                        />
                    </form>
                </Form>
            </div>
        </SettingSection>
    );
}