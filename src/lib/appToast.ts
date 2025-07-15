// src/lib/useAppToast.ts
import { toast } from "sonner"
import { type ReactNode } from "react"
import { type ExternalToast } from "sonner"
import { Info, AlertTriangle, CheckCircle } from "lucide-react"

// --- DEFAULT CONFIGURATIONS ---

/**
 * Default options for most toasts.
 * These can be overridden in any individual toast call.
 */
const defaultToastOptions: ExternalToast = {
    duration: 3500, // 3.5 seconds
    className:"bg-blue-500 text-white",
    position: "top-right", // Default position for most toasts


}

/**
 * Default options for error toasts.
 * We want these to be visible for longer.
 */
const defaultErrorOptions: ExternalToast = {
    ...defaultToastOptions,
    duration: 6000, 
    position: "top-right", // Positioning for error toasts
}

// --- THE WRAPPER OBJECT ---

export const appToast = {
    /**
     * Displays a standard, default toast.
     * @param message The main message to display.
     * @param options All available options from the `sonner` library, which will override the defaults.
     */
    message: (message: ReactNode, options?: ExternalToast) => {
        toast(message, {
            ...defaultToastOptions,
            ...options,
        })
    },

    /**
     * Displays a success toast.
     * @param message The main message to display.
     * @param options All available options from the `sonner` library, which will override the defaults.
     */
    success: (message: ReactNode, options?: ExternalToast) => {
        toast.success(message, {
            ...defaultToastOptions,
            ...options,
        })
    },

    /**
     * Displays an error toast with a longer default duration.
     * @param message The main message to display.
     * @param options All available options from the `sonner` library, which will override the defaults.
     */
    error: (message: ReactNode, options?: ExternalToast) => {
        toast.error(message, {
            ...defaultErrorOptions,
            ...options,
        })
    },

    /**
     * Displays an informational toast with a default info icon.
     * The icon can be overridden in the options.
     * @param message The main message to display.
     * @param options All available options from the `sonner` library, which will override the defaults.
     */
    info: (message: ReactNode, options?: ExternalToast) => {
        toast(message, {
            ...defaultToastOptions,
            icon: Info({ className: "h-4 w-4" }), 
      ...options, // User's options will override the default icon if provided
        })
    },

    /**
     * Displays a warning toast with a default warning icon.
     * The icon can be overridden in the options.
     * @param message The main message to display.
     * @param options All available options from the `sonner` library, which will override the defaults.
     */
    warning: (message: ReactNode, options?: ExternalToast) => {
        toast(message, {
            ...defaultToastOptions,
            icon:  AlertTriangle({ className: "h-4 w-4" }),
      ...options, // User's options will override the default icon if provided
        })
    },

    /**
     * A powerful toast that tracks a promise, automatically updating from
     * a "loading" state to a "success" or "error" state.
     * @param promise The promise to track.
     * @param messages The messages for each state (loading, success, error).
     * @param options All available options from the `sonner` library, which will override the defaults.
     */
    promise: <T,>(
        promise: Promise<T>,
        messages: {
            loading: ReactNode
            success: (data: T) => ReactNode
            error: (error: unknown) => ReactNode
        },
        options?: ExternalToast
    ) => {
        toast.promise(promise, {
            ...defaultToastOptions,
            ...messages,
            ...options,
        })
    },
}