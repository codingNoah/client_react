"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { EnhancedInput } from "@/components/shared/EnhancedInput";

// 1. Define the form schema with Zod.
// This defines the validation rules for each field.
const formSchema = z.object({
  firstName: z.string().min(1, { message: "First name is required." }),
  lastName: z.string().min(1, { message: "Last name is required." }),
  phoneNo: z.string().min(10, { message: "A valid phone number is required." }),
  email: z.string().email({ message: "Please enter a valid email." }),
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
    },
  });

  // 3. Define a submit handler.
  function onSubmit(values: z.infer<typeof formSchema>) {}

  return (
    // The <Form> component from shadcn/ui connects the form definition
    // with the actual form fields.
    <Form {...form}>
      <div className="flex flex-col gap-4">
        {/* First Name and Last Name fields in a flex container */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="firstName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>First Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter First Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Last Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Last Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {/* Phone Number field */}
        <FormField
          control={form.control}
          name="phoneNo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone No.</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Enter Phone Number" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* Email field */}
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <EnhancedInput placeholder="Enter Buyer's Email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </Form>
  );
}
