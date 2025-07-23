// src/lib/validationSchemas.ts
import { z } from "zod";

// --- Single Field Schemas ---

export const emailSchema = z.object({
    email: z.string().email({
        message: "Please enter a valid email address (e.g., example@domain.com)",
    }),
});

export const fullNameSchema = z.object({
    fullName: z.string().trim()
        .refine((value) => {
            const nameParts = value.split(' ').filter(part => part.length > 0);
            return nameParts.length >= 2 && nameParts.every(part => part.length >= 2);
        }, {
            message: "Please enter your full name, with each part having at least two letters (e.g., Mike Smith)",
        })
        .refine((value) => {
            const nameParts = value.split(' ').filter(part => part.length > 0);
            const nameRegex = /^[A-Za-z]+$/;
            return nameParts.every(part => nameRegex.test(part));
        }, {
            message: "Each part of your name must contain only letters (A-Z, a-z)",
        }),
});

export const phoneNumberSchema = z.object({
    // We validate the raw 10-digit string from the UI
    phoneNumber: z.string()
        .refine(value => /^\d{10}$/.test(value), {
            message: "Phone number must be exactly 10 digits.",
        })
        .refine(value => /^[2-9]\d{2}[2-9]\d{2}\d{4}$/.test(value), {
            message: "US phone: area/exchange code cannot start with 0 or 1.",
        }),
});


// --- Multi-Field "Group" Schema ---

// This is the most powerful part: a reusable block for password + confirmation
export const passwordSchema = z.object({
    password: z.string()
        .min(12, { message: "Password must be at least 12 characters long" })
        .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter (A-Z)" })
        .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter (a-z)" })
        .regex(/[0-9]/, { message: "Password must contain at least one number (0-9)" })
        .regex(/[!@#$%^&*()_+\-=[\]{}|;:,.<>?]/, { message: "Password must contain at least one special character (e.g., !@#$%^&*)" }),
    confirmPassword: z.string(),
});
   




const facebookRegex = new RegExp(
    /(?:https?:\/\/)?(?:www\.)?(?:facebook\.com|fb\.me)\/(?:(?:\w)*#!\/)?(?:pages\/)?(?:[\w-]*\/)*([\w\-.]+)/
);
const instagramRegex = new RegExp(
    /(?:(?:http|https):\/\/)?(?:www\.)?(?:instagram\.com|instagr\.am)\/([A-Za-z0-9_]+)/
);
const youtubeRegex = new RegExp(
    /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com|youtu\.be)\/(?:watch\?v=)?(?:channel\/)?(?:user\/)?([a-zA-Z0-9\-_]+)/
);
const linkedinRegex = new RegExp(
    /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:in|pub|profile)\/([a-zA-Z0-9\-_]+)/
);

export const socialLinksSchema = z.object({
    facebookLink: z
        .string()
        .optional()
        .or(z.literal(""))
        .refine((val) => !val || facebookRegex.test(val), {
            message: "Invalid Facebook link",
        }),
    instagramLink: z
        .string()
        .optional()
        .or(z.literal(""))
        .refine((val) => !val || instagramRegex.test(val), {
            message: "Invalid Instagram link",
        }),
    youtubeLink: z
        .string()
        .optional()
        .or(z.literal(""))
        .refine((val) => !val || youtubeRegex.test(val), {
            message: "Invalid Youtube link",
        }),
    linkedinLink: z
        .string()
        .optional()
        .or(z.literal(""))
        .refine((val) => !val || linkedinRegex.test(val), {
            message: "Invalid LinkedIn link",
        }),
});