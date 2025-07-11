import { LoadingButton } from "@/components/shared/LoadingButton";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, Form } from "@/components/ui/form";
import { passwordResetSchema, type TPasswordResetSchema } from "@/lib/schema/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import MailIcon from "@/assets/images/pass_reset.svg"
import { PasswordInput } from "@/components/shared/PasswordInput";


export function PasswordResetPage() {
    const form = useForm<TPasswordResetSchema>({
        resolver: zodResolver(passwordResetSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    })

    async function onSubmit(values: TPasswordResetSchema) {
        // This function will only be called if validation is successful.
        // The `values` object is fully type-safe!
        await new Promise((resolve) => setTimeout(resolve, 3000));
        console.log("Form submitted with:", values)
    }
    return (
        <div className="w-full max-w-lg space-y-10 relative rounded-xl p-10 bg-card text-card-foreground shadow-none  md:p-8">
            <div className="flex justify-center mb-6">
                <div className="flex items-center justify-center rounded-full bg-muted">
                    <img src={MailIcon} alt="mail" className="size-28 aw-28 max-w-sm" />
                </div>
            </div>
            {/* Header Text */}
            <div className="text-center ">
                <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
                    Reset Your Password
                </h1>
                <p className="mt-2 text-muted-foreground">
                    Enter your new password below
                </p>
            </div>
            <Form {...form}>
                {/* The actual HTML form element */}
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full">
                    {/* === EMAIL FIELD === */}
                    {/* === Password Field === */}
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>New Password</FormLabel>
                                <FormControl>
                                    {/* Use our reusable component */}
                                    <PasswordInput className='py-6' placeholder="Enter your new password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* === Confirm Password Field === */}
                    <FormField
                        control={form.control}
                        name="confirmPassword"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Confirm New Password</FormLabel>
                                <FormControl>
                                    {/* Reuse the component for consistency */}
                                    <PasswordInput className='py-6' placeholder="Confirm your new password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="space-y-2 w-full">
                        <LoadingButton
                            type="submit"
                            className="w-full !mt-6"
                            isLoading={form.formState.isSubmitting}
                            loadingText="Processing"
                        >
                            Reset Password
                        </LoadingButton>
                    </div>
                </form>
            </Form>
        </div>
    )
}
