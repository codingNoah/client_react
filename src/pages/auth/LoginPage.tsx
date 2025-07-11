import { Link } from 'react-router'; // For navigation links
import { Input } from '@/components/ui/input';
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"


// Import shadcn/ui components
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import HomedispoLogo from '@/assets/homedispo_logo.svg'; // Import your logo image
import { PasswordInput } from '@/components/shared/PasswordInput';
import { loginSchema, type TloginSchema } from '@/lib/schema/auth';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { useNavigate } from "react-router";
import { appToast } from '@/lib/appToast';

// A simple dummy logo component using SVG
const Logo = () => <img src={HomedispoLogo} alt="Home Dispo Logo" className="w-36 h-12 " />;


export function LoginForm() {
    const navigate = useNavigate();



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
        await new Promise((resolve) => setTimeout(resolve, 3000));
        toast.success("Login successful!", {
            description: "You have successfully logged in.",
            duration: 3000,
            position: "top-right",
            className:"bg-primary",
            
            
        })

       appToast.success("Test App", {
        className:"bg-primary"

       })

       navigate("/email-2fa-otp")

        // Here you would typically call your API for authentication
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