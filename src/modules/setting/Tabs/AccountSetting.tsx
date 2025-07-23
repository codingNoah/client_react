import { AccountSettingsSchema, type TAccountSettingsSchema } from "@/lib/schema/settingPage"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import SettingSection from "../components/SettingSection"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { PasswordInput } from "@/components/shared/PasswordInput"
import { Button } from "@/components/ui/button"
import { LoadingButton } from "@/components/shared/LoadingButton"

export default function AccountSetting() {
    const form = useForm<TAccountSettingsSchema>(
        {
            resolver: zodResolver(AccountSettingsSchema),
            defaultValues: {
                currentPassword: "",
                password: "",
                confirmPassword: ""
            }
        }
    )
    const onSubmit = async (data: TAccountSettingsSchema) => {
        // Handle form submission logic here
        console.log("Form submitted with data:", data);
        // You can call an API or perform any other action
    }
    return (
        <div className="bg-card rounded-lg p-4 ">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full">
                    <div className="flex flex-col gap-6">
                        <SettingSection>
                            <div className="flex flex-col gap-4 max-w-56">
                                <h2 className="font-semibold"> Password </h2>
                                <p className="text-muted-foreground ">
                                    Make a strong password to ensure your account is secured.
                                </p>
                            </div>
                            <div className="flex flex-col gap-4 ">
                                <FormField
                                    name="currentPassword"
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Current Password</FormLabel>
                                            <FormControl>
                                                <PasswordInput {...field} placeholder="Enter your current password" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <div className="flex flex-col md:flex-row gap-4">
                                    <FormField
                                        name="password"
                                        control={form.control}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>New Password</FormLabel>
                                                <FormControl>
                                                    <PasswordInput {...field} placeholder="Enter your new password" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        name="confirmPassword"
                                        control={form.control}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Confirm Password</FormLabel>
                                                <FormControl>
                                                    <PasswordInput {...field} placeholder="Confirm your new password" />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>
                        </SettingSection>
                        <div className="ml-auto space-x-4">
                            <Button variant="outline" onClick={() => form.reset()}>
                                Discard changes
                            </Button>
                            <LoadingButton isLoading={form.formState.isSubmitting} loadingText="Saving">
                                Save changes
                            </LoadingButton>
                        </div>
                    </div>
                </form>
            </Form>
        </div>
    )
}



