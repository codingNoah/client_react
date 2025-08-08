// src/redux/api/mediaApi.ts
import { baseApi } from "@/redux/api/baseApi";
import type { ApiResponse } from "../type";

export interface UploadUrlRequest {
  file_name: string;
  content_type: string;
  module: string;
  entity_id: string;
}

export interface UploadUrlResponse {
  upload_url: string;
  s3_key: string;
  expires_in: number;
}

export const mediaApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUploadUrl: builder.mutation<
      ApiResponse<UploadUrlResponse>,
      UploadUrlRequest
    >({
      query: (body) => ({
        url: "/media/upload-url",
        method: "POST",
        body,
      }),
    }),
  }),
});

export const { useGetUploadUrlMutation } = mediaApi;
