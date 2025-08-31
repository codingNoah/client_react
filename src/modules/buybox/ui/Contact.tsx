"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Form } from "@/components/ui/form";
import { FormInput } from "@/components/shared/form_state/FormInput";

// 1. Define the form schema with Zod.
// This defines the validation rules for each field.
const formSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required." }),
  lastName: z.string().min(1, { message: "Last name is required." }),
  phoneNo: z.string().min(10, { message: "A valid phone number is required." }),
  email: z.string().email({ message: "Please enter a valid email." }),
  isForSelf: z.boolean().default(false),
});

/**
 * A reusable form component for collecting buyer information.
 *
 * Built with shadcn/ui Form, Zod for validation, and React Hook Form.
 * The layout uses Flexbox to position First Name and Last Name on the same row.
 * All components (`Input`, `Label`, etc.) are from the shadcn/ui library,
 * ensuring they follow the semantic color and style guide.
 */
export function BuyerForm() {
  // 2. Define the form using the useForm hook.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    // Set default values to match the image or be empty
    defaultValues: {
      firstName: "",
      lastName: "",
      phoneNo: "(123) 234 8900", // Pre-filled from the image
      email: "",
      isForSelf: false,
    },
  });

  // 3. Define a submit handler.
  function onSubmit(values: z.infer<typeof formSchema>) {
    // TODO: integrate with API
    console.log("Buyer form submit", values);
  }

  return (
    // The <Form> component from shadcn/ui connects the form definition
    // with the actual form fields.
    <Form {...form}>
      <div className="flex flex-col gap-4">
        {/* First Name and Last Name fields in a flex container */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormInput
            control={form.control}
            name="firstName"
            label="First Name"
            placeholder="Enter First Name"
          />
          <FormInput
            control={form.control}
            name="lastName"
            label="Last Name"
            placeholder="Enter Last Name"
          />
        </div>
        <FormInput
          control={form.control}
          name="phoneNo"
          label="Phone No."
          placeholder="Enter Phone Number"
        />
        <FormInput
          control={form.control}
          name="email"
          label="Email"
          placeholder="Enter Buyer's Email"
        />
        {/* isForSelf toggle (checkbox rendered via FormInput for now or could swap to FormSwitch) */}
        <div className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            id="isForSelf"
            {...form.register("isForSelf")}
            className="h-4 w-4 rounded border-muted-foreground/40"
          />
          <label htmlFor="isForSelf" className="select-none">
            This buyer is myself
          </label>
        </div>
      </div>
    </Form>
  );
}
