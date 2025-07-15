export interface ApiResponse<T = unknown> {
    success: boolean
    data: T | null
    message: string | null
    error: Record<string, unknown> | null,
    statusCode: number
}