import { useState, useCallback } from 'react';
// No RTK Query type imports are needed for the function signature itself!
import { appToast } from '@/lib/appToast';
import { isFetchBaseQueryError } from "@/redux/api/utils";
import type { ApiMutationOptions, ApiResponse } from '@/redux/api/type'; // Your options type remains the same
 // Your options type remains the same

// Helper type to correctly infer the argument type of the mutation trigger.
type MutationTriggerArg<T> = T extends (arg: infer U) => any ? U : never;

/**
 * A robust, reusable hook for handling RTK Query mutations with comprehensive
 * state and side-effect management. It simplifies error handling, success feedback,
 * and loading states.
 *
 * @param TErrorPayload The specific type of the `data` object in a failed API response.
 * @param TTrigger The type of the RTK Query mutation trigger function, which is inferred automatically.
 * @param trigger The mutation trigger function returned from an RTK Query `use...Mutation` hook.
 * @param options The configuration object for handling all states of the mutation.
 * @returns A tuple containing the async `execute` function and an `isLoading` boolean.
 */
export function useApiMutation<
    TTrigger extends (args: any) => { unwrap: () => Promise<any> }, TErrorPayload extends ApiResponse = ApiResponse
>(
    trigger: TTrigger,
    options: ApiMutationOptions<
        Awaited<ReturnType<ReturnType<TTrigger>['unwrap']>>,
        [MutationTriggerArg<TTrigger>],
        TErrorPayload
    >
): [(args: MutationTriggerArg<TTrigger>) => Promise<void>, { isLoading: boolean }] {

    const [isLoading, setIsLoading] = useState(false);

    const execute = useCallback(async (args: MutationTriggerArg<TTrigger>) => {
        if (options.onBefore) {
            const proceed = await options.onBefore(args);
            if (!proceed) {
                return;
            }
        }

        setIsLoading(true);

        try {
            const response = await trigger(args).unwrap();

            if (options.checkSuccess && !options.checkSuccess(response)) {
                if (options.onBusinessError) {
                    options.onBusinessError(response, args);
                } else {
                    appToast.error("Operation failed", {
                        description: (response as any)?.message || "An unexpected issue occurred.",
                    });
                }
            } else {
                if (options.successMessage) {
                    appToast.success(options.successMessage);
                }
                await options.onSuccess?.(response, args);
            }
        } catch (error) {
            if (isFetchBaseQueryError(error)) {
                if (options.onApiError) {
                    options.onApiError(error.data as TErrorPayload, args);
                } else {
                    const errorMsg = (error.data as TErrorPayload)?.message || `Server error: ${error.status}`;
                    appToast.error("Request failed", { description: errorMsg });
                }
            } else {
                if (options.onGenericError) {
                    options.onGenericError(error);
                } else {
                    appToast.error("An unexpected error occurred", {
                        description: "Please check your network and try again.",
                    });
                }
                console.error("Unexpected error:", error);
            }
        } finally {
            setIsLoading(false);
            options.onFinally?.();
        }
    }, [trigger, options]);

    return [execute, { isLoading }];
}