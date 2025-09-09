import {
  injectServiceEndpoints,
  type BaseEndpointBuilder,
} from "@/redux/api/baseApi"; // Updated to use service-aware injector
import type { ApiResponse } from "../type";
import type { UserSearchResult } from "../auth/userSlice";

export const userSearch = injectServiceEndpoints(
  "core",
  (builder: BaseEndpointBuilder) => ({
    searchDirectory: builder.mutation<
      ApiResponse<UserSearchResult[]>,
      { query: string }
    >({
      query: (body) => ({
        url: "/users/search",
        method: "POST",
        body,
      }),
    }),
    searchNetwork: builder.mutation<
      ApiResponse<UserSearchResult[]>,
      { query: string }
    >({
      query: (body) => ({
        url: "/users/search/network",
        method: "POST",
        body,
      }),
    }),
  }),
);

export const { useSearchDirectoryMutation, useSearchNetworkMutation } =
  userSearch;
