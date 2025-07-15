"use client" // This component uses client-side hooks and interactivity

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Link } from "react-router"

// 1. Import your final, assembled schema and its TypeScript type
import { signUpSchema, type TSignUpSchema } from "@/lib/schema/auth"

// Import all necessary UI components
import { Checkbox } from "@/components/ui/checkbox"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/shared/PasswordInput"
import { FormPatternInput } from "@/components/shared/FormPatternInput"
import HomedispoLogo from '@/assets/rei_logo.svg'; // Import your logo image
import { LoadingButton } from "@/components/shared/LoadingButton"
import { useNavigate } from "react-router";

import { useSignupMutation } from "@/redux/api/auth/authApi"
import { appToast } from "@/lib/appToast"
import { isFetchBaseQueryError } from "@/redux/api/utils"
import type { ApiResponse } from "@/redux/api/type"

// A simple dummy logo component using SVG
const Logo = () => <img src={HomedispoLogo} alt="Home Dispo Logo" className="w-36 h-12 " />;

export function SignUpPage() {
    const [signup] = useSignupMutation();
    const navigate = useNavigate();
    // 2. Initialize the form with react-hook-form, connecting our schema
    const form = useForm<TSignUpSchema>({
        resolver: zodResolver(signUpSchema),
        // Provide default values to initialize the form state
        defaultValues: {
            fullName: "",
            email: "",
            phoneNumber: "", // The raw, unformatted state is just a string
            password: "",
            confirmPassword: "",
            terms: false, // Default the checkbox to unchecked
        },
    })

    // 3. Define the submit handler
    async function onSubmit(values: TSignUpSchema) {
        try {
            const response = await signup({
                email: values.email,
                password: values.password,
                name: values.fullName,
                phone_number: values.phoneNumber, // Clean the phone number to digits only
            }).unwrap();

            // navigate user with more data to the next page
            if (response.success) {
                appToast.success("Signup successful", {
                    description: "Welcome aboard!",
                });
                navigate("/email-2fa-otp", {
                    state: {
                        email: values.email,
                        fullName: values.fullName,
                        phoneNumber: values.phoneNumber,
                    }
                })
                return;
            }

            console.log("SIGN UP RESPONSE:", response);



            if (!response.success) {
                // Handle the error case
                console.error("Signup failed:", response.message);

                appToast.error("Signup failed", {
                    description: response.message || "Please try again later.",
                })
                return;
            }

            appToast.success("Signup successful", {
                description: "Welcome aboard!",
            });


            console.log("SIGN UP SUCCESSFUL:", {
                fullName: values.fullName,
                email: values.email,
                // The phone number is the clean, raw string of digits
                phoneNumber: values.phoneNumber,
                password: values.password, // You'd typically only send the main password
                termsAccepted: values.terms,
            });
            console.log("Form submitted with:", values)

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
        }        // In a real app, you would make an API call here to register the user.
    }

    return (
        <div className="w-full">
            <div className='flex flex-col items-center mb-8 gap-4'>
                <Logo />
                <h1 className="text-3xl font-bold">Create an Account</h1>
                <p className="text-muted-foreground">Enter your details below to get started.</p>
            </div>

            {/* 4. The main shadcn/ui Form component */}
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

                    {/* === Full Name Field === */}
                    <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl>
                                    <Input className='py-6' placeholder="e.g., Mike Smith" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* === Email Field === */}
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                    <Input className='py-6' type="email" placeholder="example@domain.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* === Phone Number Field (with special handling) === */}
                    <FormField
                        control={form.control}
                        name="phoneNumber"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Phone Number</FormLabel>
                                <FormControl>
                                    <FormPatternInput
                                        className='py-6'
                                        format="(###) ###-####"
                                        mask={"_"}
                                        placeholder="(123) 456-7890"
                                        // Manually connect the change handler
                                        onValueChange={(values) => {
                                            // Pass the raw string of digits ("1234567890") to the form state
                                            field.onChange(values.value);
                                        }}
                                        // Manually pass the ref and name
                                        ref={field.ref}
                                        name={field.name}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* === Password Field === */}
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Password</FormLabel>
                                <FormControl>
                                    {/* Use our reusable component */}
                                    <PasswordInput className='py-6' placeholder="Enter your password" {...field} />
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
                                <FormLabel>Confirm Password</FormLabel>
                                <FormControl>
                                    {/* Reuse the component for consistency */}
                                    <PasswordInput className='py-6' placeholder="Confirm your password" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {/* === Terms of Service Checkbox (with special handling) === */}
                    <FormField
                        control={form.control}
                        name="terms"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0 pt-2">
                                <FormControl>
                                    <Checkbox
                                        // Manually connect the checked state and the change handler
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                    <FormLabel>
                                        I agree to the{" "}
                                        <Link to="/terms" className="text-blue-600 hover:underline">
                                            Terms of Service
                                        </Link>
                                    </FormLabel>
                                    <FormMessage />
                                </div>
                            </FormItem>
                        )}
                    />

                    {/* <Button type="submit" className="w-full !mt-6">
                        Create Account
                    </Button> */}
                    <LoadingButton
                        type="submit"
                        className="w-full !mt-6"
                        isLoading={form.formState.isSubmitting}
                        loadingText="Creating Account..."
                    >
                        Create Account
                    </LoadingButton>

                    <div className="text-center  text-muted-foreground pt-2">
                        Already have an account?{" "}
                        <Link to="/login" className="font-semibold text-primary hover:underline">
                            Log In
                        </Link>
                    </div>
                </form>
            </Form>
        </div>
    )
}