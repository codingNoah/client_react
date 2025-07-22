import { Link, useLocation } from 'react-router'; // For navigation links
import { Input } from '@/components/ui/input';
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"


import HomedispoLogo from '@/assets/rei_logo.svg'; // Import your logo image
import { PasswordInput } from '@/components/shared/PasswordInput';
import { loginSchema, type TloginSchema } from '@/lib/schema/auth';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { useNavigate } from "react-router";
import { appToast } from '@/lib/appToast';
import { useLoginMutation } from '@/redux/api/auth/authApi';
import { useAppDispatch } from '@/redux/hook';
import { logIn } from '@/redux/api/auth/userSlice'; // Import the login action
import { useApiMutation } from '@/hooks/useApiMutation';
import { useEffect, useState } from 'react';

// A simple dummy logo component using SVG
const Logo = () => <img src={HomedispoLogo} alt="Home Dispo Logo" className="w-36 h-12 " />;


export function LoginForm() {
    const navigate = useNavigate();
    const [login] = useLoginMutation();
    const dispatch = useAppDispatch();
    const location = useLocation();
    const [showResetPasswordRequestSuccess, setShowResetPasswordRequestSuccess] = useState(false);


    //get state from navigate
    const state = location.state;
    useEffect(() => {
        if (state && state.action === "showResetPasswordRequestSuccess") {
            setShowResetPasswordRequestSuccess(true);
        }
    }, [state]);

    // 1. Initialize the form with react-hook-form
    const form = useForm<TloginSchema>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })
    const [executeLogin, { isLoading }] = useApiMutation(
        login,
        {
            // 3. Define the condition for a true "business success"
            checkSuccess: (response) => response.success && !!response.data,

            // 4. This runs ONLY if `checkSuccess` returns true
            onSuccess: (response) => {
                // `response.data` is guaranteed to exist here because of `checkSuccess`
                dispatch(logIn({
                    token: {
                        accessToken: response.data?.accessToken || "",
                        idToken: response.data?.idToken || "",
                        refreshToken: response.data?.refreshToken || ""
                    },
                    user: {} // Assuming you populate this later
                }));
                appToast.success("Login successful", {
                    description: "Welcome back!",
                });
                navigate("/rei-directory");
            },

            // 5. This runs if the API call succeeded (2xx) but `checkSuccess` failed
            onBusinessError: (response) => {
                appToast.error("Login failed", {
                    description: response.message || "Please check your credentials and try again.",
                });
            },

            // 6. This runs for API errors (4xx, 5xx)
            onApiError: (data, args) => {
                const errorData = data; // Safely cast here
                appToast.error("Login failed", {
                    description: (errorData.message || "Please try again later."),
                });

                // Check if a key called action in errorData.error exists
                if (errorData.error?.action) {
                    if (errorData.error.action === "Redirect_to_otp_confirmation_page") {
                        navigate("/email-2fa-otp", {
                            state: {
                                email: args.email
                            },
                        });
                    }
                }
            }

            // Note: We can omit `onGenericError` to use the default toast message
            // from the hook for network issues.
        }
    );
    async function onSubmit(values: TloginSchema) {
        executeLogin(values);
    }

    return (
        // 3. The main Form component from shadcn/ui
        <div className='flex flex-col items-center w-full'>
            {/* Logo */}
            <div className='flex flex-col items-center mb-8 gap-4'>
                <Logo />
                {/* Heading */}
                <h1 className="text-3xl font-bold text-text-main ">
                    Welcome Back!
                </h1>
                <p className="text-muted-foreground mt-2 ">
                    Please enter your credentials to continue.
                </p>
            </div>
            <Form {...form}>
                {/* The actual HTML form element */}
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full">
                    {/* === EMAIL FIELD === */}
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Email address <span className="text-destructive">*</span>
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        type="email"
                                        className='py-6'
                                        placeholder="Enter your email"
                                        {...field}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* === PASSWORD FIELD === */}
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem className=''>
                                <FormLabel>Password</FormLabel>
                                <FormControl>
                                    {/* Use our reusable component */}
                                    <PasswordInput className='py-6' placeholder="Enter your password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {/* Forgot Password Link */}
                    <div className="text-right">
                        <Link
                            to="/forgot-password"
                            className="text-sm font-medium text-primary hover:underline"
                        >
                            Forgot Password?
                        </Link>
                    </div>
                    {/* The Submit Button */}
                    <LoadingButton

                        type="submit"
                        className="w-full !mt-6 "
                        isLoading={isLoading}
                        loadingText="Logging in..."
                    >
                        Login
                    </LoadingButton>
                </form>
            </Form>



            <AlertDialog open={showResetPasswordRequestSuccess} onOpenChange={setShowResetPasswordRequestSuccess}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Password Reset Request Successful</AlertDialogTitle>
                        <AlertDialogDescription>
                            Please check your email for a link to reset your password.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Ok</AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <p className="mt-8  text-center text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/signup" className="font-medium text-primary hover:underline">
                    Sign Up
                </Link>
            </p>
        </div>
    )
}

export default LoginForm;