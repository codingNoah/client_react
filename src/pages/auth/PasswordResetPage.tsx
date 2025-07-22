import { LoadingButton } from "@/components/shared/LoadingButton";
import { FormField, FormItem, FormLabel, FormControl, FormMessage, Form } from "@/components/ui/form";
import { passwordResetSchema, type TPasswordResetSchema } from "@/lib/schema/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import MailIcon from "@/assets/images/pass_reset.svg"
import { PasswordInput } from "@/components/shared/PasswordInput";
import { useNavigate, useParams } from "react-router";
import { useResetPasswordMutation } from "@/redux/api/auth/authApi";
import { useApiMutation } from "@/hooks/useApiMutation";
import  { appToast } from "@/lib/appToast";


export function PasswordResetPage() {
    const form = useForm<TPasswordResetSchema>({
        resolver: zodResolver(passwordResetSchema),
        defaultValues: {
            password: "",
            confirmPassword: "",
        },
    });
    const navigate = useNavigate();

    const [PasswordReset] = useResetPasswordMutation()
      const [executePasswordReset] = useApiMutation(
        PasswordReset,
        {
          // 3. Define the condition for a true "business success"
          checkSuccess: (response) => response.success,
    
          // 4. This runs ONLY if `checkSuccess` returns true
          onSuccess: (_) => {
            navigate("/login");
            appToast.success('Password Reset successfully');
          },
    
          // 5. This runs if the API call succeeded (2xx) but `checkSuccess` failed
          onBusinessError: (response) => {
            appToast.error("Password reset failed", {
              description: response.message || "Please try again later.",
            });
          },
    
          // 6. This runs for API errors (4xx, 5xx)
          onApiError: (data, _) => {
            const errorData = data; // Safely cast here
            appToast.error("Password reset failed", {
              description: (errorData.message || "Please try again later."),
            });
          }
        }
      );
    
      

    //get tokem from the url params using react-router
    const { token } = useParams<{ token: string }>();


    async function onSubmit(values: TPasswordResetSchema) {
        if (!token){
            return
        }
        await executePasswordReset({newPassword:values.password, token:token})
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
