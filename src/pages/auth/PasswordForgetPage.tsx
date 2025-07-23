import MailIcon from "@/assets/images/pass_reset.svg";
import { LoadingButton } from "@/components/shared/LoadingButton";
import { Button } from "@/components/ui/button";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  Form,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useApiMutation } from "@/hooks/useApiMutation";
import { appToast } from "@/lib/appToast";
import { useRequestPasswordResetMutation } from "@/redux/api/auth/authApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { z } from "zod";

export function PasswordForgetPage() {
  const navigate = useNavigate();
  const ResetPassSchema = z.object({
    email: z.string().email({
      message: "Please enter a valid email address.",
    }),
  });
  type TResetPassSchema = z.infer<typeof ResetPassSchema>;
  const form = useForm<TResetPassSchema>({
    resolver: zodResolver(ResetPassSchema),
    defaultValues: {
      email: "",
    },
  });
  const [RequestPasswordReset] = useRequestPasswordResetMutation();
  const [executeRequestPasswordReset] = useApiMutation(RequestPasswordReset, {
    // 3. Define the condition for a true "business success"
    checkSuccess: (response) => response.success,

    // 4. This runs ONLY if `checkSuccess` returns true
    onSuccess: (_) => {
      navigate("/login", {
        state: { action: "showResetPasswordRequestSuccess" },
      });
    },

    // 5. This runs if the API call succeeded (2xx) but `checkSuccess` failed
    onBusinessError: (response) => {
      appToast.error("Password reset request failed", {
        description: response.message || "Please try again later.",
      });
    },

    // 6. This runs for API errors (4xx, 5xx)
    onApiError: (data, _) => {
      const errorData = data; // Safely cast here
      appToast.error("Password reset request failed", {
        description: errorData.message || "Please try again later.",
      });
    },

    // Note: We can omit `onGenericError` to use the default toast message
    // from the hook for network issues.
  });

  async function onSubmit(values: TResetPassSchema) {
    await executeRequestPasswordReset({ email: values.email });
  }
  return (
    <div className="bg-card text-card-foreground relative w-full max-w-lg space-y-10 rounded-xl p-10 shadow-none md:p-8">
      <div className="mb-6 flex justify-center">
        <div className="bg-muted flex items-center justify-center rounded-full">
          <img src={MailIcon} alt="mail" className="aw-28 size-28 max-w-sm" />
        </div>
      </div>
      {/* Header Text */}
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight md:text-4xl">
          Forgot Your Password?
        </h1>
        <p className="text-muted-foreground mt-2">
          Enter your email for instructions.
        </p>
      </div>
      <Form {...form}>
        {/* The actual HTML form element */}
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-6"
        >
          {/* === EMAIL FIELD === */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Registered Email <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    className="py-6"
                    placeholder="Enter your registered email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="w-full space-y-2">
            <LoadingButton
              type="submit"
              className="!mt-6 w-full"
              isLoading={form.formState.isSubmitting}
              loadingText="Processing"
            >
              Reset Password
            </LoadingButton>
            <Link to="/login">
              <Button variant="secondary" className="w-full">
                Back to Login
              </Button>
            </Link>
          </div>
        </form>
      </Form>
    </div>
  );
}
