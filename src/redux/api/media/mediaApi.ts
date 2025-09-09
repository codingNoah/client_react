// src/redux/api/mediaApi.ts
import {
  injectServiceEndpoints,
  type BaseEndpointBuilder,
} from "@/redux/api/baseApi"; // Updated to use service-aware injector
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

// Object retrieval (preview/download) response shape
export interface GetObjectRequest {
  s3_key: string;
}

export interface GetObjectResponse {
  preview_url: string; // regular viewable URL
  download_url: string; // force download URL
  s3_key: string;
  original_file_name: string;
  expires_in: number; // TTL seconds
}

export const mediaApi = injectServiceEndpoints(
  "core",
  (builder: BaseEndpointBuilder) => ({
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
    getObject: builder.mutation<
      ApiResponse<GetObjectResponse>,
      GetObjectRequest
    >({
      query: (body) => ({
        url: "/media/download-url",
        method: "POST",
        body,
      }),
    }),
  }),
);

export const { useGetUploadUrlMutation, useGetObjectMutation } = mediaApi;
