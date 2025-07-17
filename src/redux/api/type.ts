export interface ApiResponse<T = unknown> {
    success: boolean
    data: T | null
    message: string | null
    error: Record<string, unknown> | null,
    statusCode: number
}


// You should have a base response type that your API uses for errors.
// If you don't have one, this is a good, minimal starting point.


/**
 * Defines the configuration options for the useApiMutation hook.
 *
 * @param TSuccess The type of the data on a successful response.
 * @param TArgs The type of the arguments passed to the mutation trigger.
 * @param TErrorPayload The specific type of the `data` object in a failed API response.
 */
export interface ApiMutationOptions<
    TSuccess,
    TArgs extends any[],
    TErrorPayload extends ApiResponse = ApiResponse
> {
    /**
     * A message to display in a success toast. If not provided, no toast is shown.
     */
    successMessage?: string;

    /**
     * A function that runs *before* the mutation is executed.
     * If it returns `false` or a promise that resolves to `false`, the mutation is cancelled.
     * Ideal for confirmation dialogs.
     * @param args The arguments the mutation will be called with.
     */
    onBefore?: (...args: TArgs) => boolean | Promise<boolean>;

    /**
     * Callback for a successful API call (e.g., 2xx status code).
     * @param data The success data returned from the `.unwrap()` call.
     * @param args The original arguments passed to the mutation.
     */
    onSuccess?: (data: TSuccess, ...args: TArgs) => void | Promise<void>;

    /**
     * A function to validate if a "successful" 2xx response is truly a success
     * according to your business rules (e.g., `response.success === true`).
     * If it returns `false`, `onBusinessError` is triggered instead of `onSuccess`.
     * @param data The success data from the API.
     * @returns `true` if it's a real success, `false` otherwise.
     */
    checkSuccess?: (data: TSuccess) => boolean;

    /**
     * Callback for when the API returns a 2xx status, but `checkSuccess` returns `false`.
     * This handles cases where the backend reports an error in the response body.
     * @param data The "successful" response data that failed the business logic check.
     */
    onBusinessError?: (data: TSuccess, ...args: TArgs) => void;

    /**
     * Callback for API errors (e.g., 4xx, 5xx status codes).
     * Receives the strongly-typed `data` object from the error response.
     * @param data The `error.data` payload, typed as TErrorPayload.
     */
    onApiError?: (data: TErrorPayload, ...args: TArgs) => void;

    /**
     * Callback for non-API errors (e.g., network issues, serialization problems).
     * @param error The `unknown` error caught, which could be a `SerializedError`.
     */
    onGenericError?: (error: unknown) => void;

    /**
     * Callback that is always executed at the end, whether the mutation
     * succeeded, failed, or was cancelled. Perfect for turning off a loading spinner.
     */
    onFinally?: () => void;
}