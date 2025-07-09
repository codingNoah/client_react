"use client"

import { useEffect, useState } from "react"
import MailIcon from "@/assets/images/pass_reset.svg"

// Import our reusable, smart OTP form component
import { OtpForm } from "@/modules/auth/components/OtpForm"
import { Button } from "@/components/ui/button";
import { ChevronLeftIcon } from "lucide-react";
import { Link } from "react-router";

// 1. Define the props for this presentation component
interface VerificationPageProps {
    email: string;
    onGoBack: () => void; // A function to handle 'Wrong Email?'
}
const INITIAL_COUNTDOWN = 60; // Define the timer duration

export function EmailOTP({ email, onGoBack }: VerificationPageProps) {
    // 2. State for managing loading during API calls
    const [isLoading, setIsLoading] = useState(false);
    const [countdown, setCountdown] = useState(INITIAL_COUNTDOWN);
    const [isCountingDown, setIsCountingDown] = useState(false);

    useEffect(() => {
        // Only run the effect if the countdown is active
        if (!isCountingDown) return;

        // If countdown reaches 0, stop the timer
        if (countdown === 0) {
            setIsCountingDown(false);
            setCountdown(INITIAL_COUNTDOWN); // Reset for the next time
            return;
        }

        // Set up the interval
        const intervalId = setInterval(() => {
            setCountdown((prevCountdown) => prevCountdown - 1);
        }, 1000);

        // This is the cleanup function.
        return () => clearInterval(intervalId);
    }, [countdown, isCountingDown]); // Rerun effect if these values change
    // 3. Define the submission logic specific to this page
    async function handleVerify(pin: string) {
        setIsLoading(true);
        console.log("Submitting to API endpoint for email verification...");
        console.log("Email:", email);
        console.log("PIN:", pin);

        // Simulate an API call
        await new Promise((resolve) => setTimeout(resolve, 2000));

        setIsLoading(false);
    }

    // 4. Define the resend logic specific to this page
    async function handleResendCode() {
        // Prevent starting a new countdown while one is already active
        if (isCountingDown) return;

        console.log("Requesting a new OTP code for:", email);
        // Mock the backend API call for resending
        await new Promise((resolve) => setTimeout(resolve, 1000));
        console.log("New OTP sent successfully.");

        // Start the countdown
        setIsCountingDown(true);
    }

    return (
        // Main container to center the content on the page
        <div className="w-full max-w-lg space-y-10 relative rounded-xl p-10 bg-card text-card-foreground shadow-none  md:p-8">
            {/* Top Icon */}
            <div className="absolute left-0 top-0">
                <Link to="/login">
                    <Button variant="link" className="flex items-center gap-1">
                        <ChevronLeftIcon /> Back
                    </Button>
                </Link>
            </div>
            <div className="flex justify-center mb-6">
                <div className="flex items-center justify-center rounded-full bg-muted">
                    <img src={MailIcon} alt="mail" className="size-28 aw-28 max-w-sm" />
                </div>
            </div>

            {/* Header Text */}
            <div className="text-center ">
                <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
                    OTP Verification
                </h1>
                <p className="mt-2 text-muted-foreground">
                    We have sent a verification code to the email address
                </p>
                <div className="mt-2 text-sm">
                    <span className="text-foreground">{email}</span>
                    <Button
                        onClick={onGoBack}
                        disabled={isLoading}
                        variant={'link'}
                        className="px-1"
                    >
                        Wrong Email?
                    </Button>
                </div>
            </div>
            <OtpForm onSubmit={handleVerify} />

            {/* Resend Link Section */}

            <div className="mt-4 text-center">
                {isCountingDown ? (
                    <p className="text-muted-foreground">
                        Didn't receive the email? You can try again in{" "}
                        <span className="font-bold text-foreground">{countdown}s</span>
                    </p>
                ) : (
                    <>
                        <span className="text-muted-foreground">Didn't receive the email? </span>
                        <Button
                            onClick={handleResendCode}
                            disabled={isLoading}
                            variant="link"
                            className="px-1 font-medium"
                        >
                            Click to resend
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}