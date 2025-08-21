export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T | null;
  message: string | null;
  error: Record<string, unknown> | null;
  statusCode: number;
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
  TErrorPayload extends ApiResponse = ApiResponse,
> {
  /** A message to display in a success toast. If not provided, no toast is shown. */
  successMessage?: string;
  /** Runs before the mutation; return false to cancel. */
  onBefore?: (...args: TArgs) => boolean | Promise<boolean>;
  /** Callback for a successful API call (e.g., 2xx). */
  onSuccess?: (data: TSuccess, ...args: TArgs) => void | Promise<void>;
  /** Validate if a 2xx response is truly a success. */
  checkSuccess?: (data: TSuccess) => boolean;
  /** Callback when checkSuccess returns false. */
  onBusinessError?: (data: TSuccess, ...args: TArgs) => void;
  /** Callback for API errors (e.g., 4xx/5xx). */
  onApiError?: (data: TErrorPayload, ...args: TArgs) => void;
  /** Callback for non-API errors (e.g., network). */
  onGenericError?: (error: unknown) => void;
  /** Always runs at the end (finally). */
  onFinally?: () => void;
}
