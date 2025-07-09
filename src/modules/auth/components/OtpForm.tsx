"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form"
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp"
import { LoadingButton } from "@/components/shared/LoadingButton"

// 1. Define the component's props interface
export interface ReusableOtpFormProps {
     onSubmit: (pin: string)  => Promise<void>; // A function that takes the pin string
    className?: string;
}

// 2. Define a very strict validation schema
const OtpValidationSchema = z.object({
    pin: z.string()
        .min(6, { message: "Your one-time password must be 6 digits." })
        .max(6, { message: "Your one-time password must be 6 digits." })
        // Regex to ensure only digits are allowed
        .regex(/^\d+$/, { message: "Only digits are allowed." }),
});

export function OtpForm({ onSubmit, className }: ReusableOtpFormProps) {
    // 3. Set up the form with our strict schema
    const form = useForm<z.infer<typeof OtpValidationSchema>>({
        resolver: zodResolver(OtpValidationSchema),
        defaultValues: {
            pin: "",
        },
    });

    // 4. Create an internal submit handler
    // This function is called by react-hook-form after successful validation.
   async function handleFormSubmit(data: z.infer<typeof OtpValidationSchema>) {
        // It then calls the `onSubmit` function passed down from the parent component.
        await onSubmit(data.pin);
    }

    return (
        <div className={className}>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="pin"
                        render={({ field }) => (
                            <FormItem className="flex flex-col items-center">
                                <FormControl>
                                    <InputOTP
                                        maxLength={6}
                                        value={field.value}
                                        onChange={(value) => {
                                            const sanitizedValue = value.replace(/[^0-9]/g, "");
                                            field.onChange(sanitizedValue);
                                        }}
                                        onComplete={() => {
                                            form.handleSubmit(handleFormSubmit)();
                                        }}
                                        disabled={form.formState.isSubmitting}
                                    >
                                        <InputOTPGroup className="space-x-4 lg:space-x-8">
                                            <InputOTPSlot index={0} className="rounded-md border-l md:size-12 md:text-lg" />
                                            <InputOTPSlot index={1} className="rounded-md border-l md:size-12 md:text-lg" />        
                                            <InputOTPSlot index={2} className="rounded-md border-l md:size-12 md:text-lg" />
                                            <InputOTPSlot index={3} className="rounded-md border-l md:size-12 md:text-lg" />      
                                            <InputOTPSlot index={4} className="rounded-md border-l md:size-12 md:text-lg" />      
                                            <InputOTPSlot index={5} className="rounded-md border-l md:size-12 md:text-lg" />      
                                        </InputOTPGroup>
                                    </InputOTP>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <LoadingButton isLoading={form.formState.isSubmitting} loadingText="Verifying..." className="w-full">
                        Verify
                    </LoadingButton>
                </form>
            </Form>
        </div>
    );
}