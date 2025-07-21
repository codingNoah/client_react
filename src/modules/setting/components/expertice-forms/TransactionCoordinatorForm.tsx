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
import { transactionCoordinatorSchema, transactionCoordinatorFormOptionsData, type TTransactionCoordinatorSchema } from "@/lib/schema/experticeSchema"
import { ExperticeSideText } from "./ExperticeSideText"

export  function TransactionCoordinatorForm() {
    const form = useForm<TTransactionCoordinatorSchema>({
        resolver: zodResolver(transactionCoordinatorSchema),
        defaultValues: {
            transactions_role: "full_time",
            transition_structure: [],
            property_type: [],
            loan_type: [],
            lien_type: [],
            transactions_experience: "1",
            transaction_coordinator_willing_to_join_venture: false,
        },
    });

    function onSubmit(data: TTransactionCoordinatorSchema) {
        console.log("Transaction Coordinator Form Submitted:", data);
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
                            name="transactions_role"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="radio"
                                    label="Work Type"
                                    required={true}
                                    options={transactionCoordinatorFormOptionsData.transactions_role.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="transition_structure"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Transaction Structure"
                                    required={true}
                                    options={transactionCoordinatorFormOptionsData.transition_structure.options}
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
                                    label="Property Type"
                                    required={true}
                                    options={transactionCoordinatorFormOptionsData.property_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="loan_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Loan Type"
                                    required={true}
                                    options={transactionCoordinatorFormOptionsData.loan_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="lien_type"
                            render={({ field }) => (
                                <FormOptionGroup
                                    type="checkbox"
                                    label="Lien Type"
                                    required={true}
                                    options={transactionCoordinatorFormOptionsData.lien_type.options}
                                    field={field}
                                />
                            )}
                        />

                        <FormSelectField
                            control={form.control}
                            name="transactions_experience"
                            label="Experience"
                            required={true}
                            placeholder="Select Experience (Years)"
                            options={transactionCoordinatorFormOptionsData.transactions_experience.options}
                        />

                        <FormToggleField
                            control={form.control}
                            name="transaction_coordinator_willing_to_join_venture"
                            label="Willing to Joint Venture"
                        />
                    </form>
                </Form>
            </div>
        </SettingSection>
    );
}