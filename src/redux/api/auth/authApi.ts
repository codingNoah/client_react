import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { ApiResponse } from "../type";

export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  phone_number: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ConfirmSignupRequest {
  email: string;
  code: string;
}

export interface ResendCodeRequest {
  email: string;
}

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://tpssqbt48j.execute-api.us-east-2.amazonaws.com/dev/",
  }),
  endpoints: (builder) => ({
    signup: builder.mutation<ApiResponse, SignupRequest>({
      query: (credentials) => ({
        url: "auth/signup",
        method: "POST",
        body: credentials,
      }),
    }),
    login: builder.mutation<
      ApiResponse<{
        accessToken: string;
        idToken: string;
        refreshToken: string;
      }>,
      LoginRequest
    >({
      query: (credentials) => ({
        url: "auth/login",
        method: "POST",
        body: credentials,
      }),
    }),
    confirmSignup: builder.mutation<ApiResponse, ConfirmSignupRequest>({
      query: (data) => ({
        url: "auth/confirm-signup",
        method: "POST",
        body: data,
      }),
    }),
    resendCode: builder.mutation<ApiResponse, ResendCodeRequest>({
      query: (data) => ({
        url: "auth/resend-code",
        method: "POST",
        body: data,
      }),
    }),
    requestPasswordReset: builder.mutation<ApiResponse, { email: string }>({
      query: (data) => ({
        url: "auth/request-reset-password",
        method: "POST",
        body: data,
      }),
    }),
    resetPassword: builder.mutation<
      ApiResponse,
      { token: string; newPassword: string }
    >({
      query: (data) => ({
        url: `auth/reset-password`,
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useSignupMutation,
  useLoginMutation,
  useConfirmSignupMutation,
  useResendCodeMutation,
  useRequestPasswordResetMutation,
  useResetPasswordMutation,
} = authApi;
