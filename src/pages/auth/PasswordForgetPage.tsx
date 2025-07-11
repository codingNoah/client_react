import MailIcon from "@/assets/images/pass_reset.svg"
import { LoadingButton } from "@/components/shared/LoadingButton"
import { Button } from "@/components/ui/button"
import  { FormField, FormItem, FormLabel, FormControl, FormMessage, Form } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import {z} from "zod"

export function PasswordForgetPage() {
  const ResetPassSchema = z.object({
    email: z.string().email({
      message: "Please enter a valid email address.",
    }),
  })
  type TResetPassSchema = z.infer<typeof ResetPassSchema>
  const form = useForm<TResetPassSchema>({
    resolver: zodResolver(ResetPassSchema),
          defaultValues: {
              email: "",
          },
      })

  async function onSubmit(values: TResetPassSchema) {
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
          Forgot Your Password?
        </h1>
        <p className="mt-2 text-muted-foreground">
          Enter your email for instructions.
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
                Registered Email <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    className='py-6'
                    placeholder="Enter your registered email"
                    {...field}
                  />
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
            <Link to="/login">
              <Button variant="secondary" className="w-full">
                Back to Login
              </Button>
            </Link>
          </div>
        </form>
      </Form>
    </div>
  )
}

