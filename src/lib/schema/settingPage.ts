import { socialLinksSchema, emailSchema, phoneNumberSchema,passwordSchema } from "@/lib/schema/components";
import { z } from "zod";

export const publicProfileSchema = emailSchema
    .extend(phoneNumberSchema.shape)
    .extend(socialLinksSchema.shape)
    .extend({
        firstName: z.string().min(2, {
            message: "First name must be at least 2 characters long.",
        }),
        lastName: z.string().min(2, {
            message: "Last name must be at least 2 characters long.",
        }),
        caption: z.string().max(500, {
            message: "maximum 500 characters allowed for about me.",
        }).optional(),
        location: z.string().optional(),
        hidePhoneNumber: z.boolean(),
        hideEmail: z.boolean(),
        companyName: z.string().optional(),
        companyWebsite: z.string()
    });

export type TPublicProfileSchema = z.infer<typeof publicProfileSchema>;



export const AccountSettingsSchema = passwordSchema.extend({
    currentPassword: z.string()
}).refine((data) => data.password === data.confirmPassword,{
    path: ["confirmPassword"], 
    message: "Passwords do not match.",
})

export type TAccountSettingsSchema = z.infer<typeof AccountSettingsSchema>;