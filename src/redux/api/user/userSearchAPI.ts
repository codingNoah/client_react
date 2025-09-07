import { baseApi } from "@/redux/api/baseApi";
import type { ApiResponse } from "../type";
import type { UserSearchResult } from "../auth/userSlice";

export const userSearch = baseApi.injectEndpoints({
  endpoints: (builder) => ({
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
});

export const { useSearchDirectoryMutation, useSearchNetworkMutation } =
  userSearch;
