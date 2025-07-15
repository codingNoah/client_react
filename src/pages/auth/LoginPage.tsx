import { Link } from 'react-router'; // For navigation links
import { Input } from '@/components/ui/input';
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"


// Import shadcn/ui components
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import HomedispoLogo from '@/assets/rei_logo.svg'; // Import your logo image
import { PasswordInput } from '@/components/shared/PasswordInput';
import { loginSchema, type TloginSchema } from '@/lib/schema/auth';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { useNavigate } from "react-router";
import { appToast } from '@/lib/appToast';
import { useLoginMutation } from '@/redux/api/auth/authApi';
import { useAppDispatch } from '@/redux/hook';
import { logIn } from '@/redux/api/auth/userSlice'; // Import the login action
import { isFetchBaseQueryError } from '@/redux/api/utils';
import type { ApiResponse } from '@/redux/api/type';

// A simple dummy logo component using SVG
const Logo = () => <img src={HomedispoLogo} alt="Home Dispo Logo" className="w-36 h-12 " />;


export function LoginForm() {
    const navigate = useNavigate();
    const [login] = useLoginMutation();
    const dispatch = useAppDispatch();




    // 1. Initialize the form with react-hook-form
    const form = useForm<TloginSchema>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    })

    // 2. Define the submit handler function
    async function onSubmit(values: TloginSchema) {
        // This function will only be called if validation is successful.
        // The `values` object is fully type-safe!

        try {
            const response = await login(values).unwrap();
            console.log("Login response:", response);
            if (!response.success) {
                appToast.error("Login failed", {
                    description: response.message || "Please check your credentials and try again.",
                });
                return;
            }
            if (!response.data) {
                appToast.error("Login failed", {
                    description: "No user data returned. Please try again.",
                });
                return;
            }
            dispatch(logIn({
                token: {
                    accessToken: response.data.accessToken,
                    idToken: response.data.idToken,
                    refreshToken: response.data.refreshToken
                },
                user: {}
            }))
            appToast.success("Login successful", {
                description: "Welcome back!",
            });
            navigate("/rei-directory");
        } catch (error) {
            if (isFetchBaseQueryError(error)) {
                const data = (error.data as ApiResponse);
                appToast.error("Login failed", {
                    description: (data.message || "Please try again later."),
                });
            } else {
                appToast.error("Login failed", {
                    description: "Please try again later.",
                });
            }
        }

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
                    Enter your details below to create an account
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
                        isLoading={form.formState.isSubmitting}
                        loadingText="Logging in..."
                    >
                        Login
                    </LoadingButton>
                </form>
            </Form>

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