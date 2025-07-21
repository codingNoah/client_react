import { z } from 'zod'

import { fullNameSchema, emailSchema, phoneNumberSchema, passwordSchema } from "@/lib/schema/components";

// 1. Build the SignUp Schema by extending our components
export const signUpSchema = fullNameSchema
    .extend(emailSchema.shape)
    .extend(phoneNumberSchema.shape)
    .extend(passwordSchema.shape)
    .extend({
        terms: z.boolean().refine((val) => val === true, {
            message: "You must agree to the terms of service.",
        }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match.",
        path: ["confirmPassword"], // Attach the error to the confirmPassword field
    })


export type TSignUpSchema = z.infer<typeof signUpSchema>


export const loginSchema = z.object({
    email: z.string().email({
        message: "Please enter a valid email address.",
    }),
    password: z.string().min(8, {
        message: "Password must be at least 8 characters long.",
    })
});
// Create a TypeScript type from the Zod schema
export type TloginSchema = z.infer<typeof loginSchema>


export const passwordResetSchema = passwordSchema.refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
})


export type TPasswordResetSchema = z.infer<typeof passwordResetSchema>


