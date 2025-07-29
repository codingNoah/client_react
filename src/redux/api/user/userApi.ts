import type { TExpertiseSchema } from "@/lib/schema/experticeSchema";
import { baseApi } from "@/redux/api/baseApi"; // 1. Import the central API
import type { ApiResponse } from "../type";
import type { UserCore } from "../auth/userSlice";
import type { TPreferencesSchema } from "@/modules/setting/libs/type";
type ExpertiseeApi = {
  userID: string;
  expertise: TExpertiseSchema;
};

// 2. Enhance the baseApi by injecting new endpoints
export const userApi = baseApi.injectEndpoints({
  // 3. Define the endpoints for this slice
  endpoints: (builder) => ({
    // === MUTATION: For changing data ===
    updateExpertise: builder.mutation<any, TExpertiseSchema>({
      // <ResponseType, ArgumentType>
      query: ({ selected_expertise, ...rest }) => ({
        url: `/users/expertise`,
        method: "POST",
        body: {
          expertise: {
            selected_expertise: selected_expertise,
            ...rest,
          },
        },
      }),
      invalidatesTags: () => [
        {
          type: "User",
          id: "EXPERTISE",
        },
      ],
    }),
    getExpertise: builder.query<ApiResponse<ExpertiseeApi>, void>({
      query: () => ({
        url: `/users/expertise`,
        method: "GET",
      }),
      providesTags: [{ type: "User", id: "EXPERTISE" }],
    }),
    getUserCore: builder.query<ApiResponse<UserCore>, void>({
      query: () => ({
        url: `/users/user-core`,
        method: "GET",
      }),
      providesTags: [{ type: "User", id: "CORE" }],
    }),

    updateUserCore: builder.mutation<ApiResponse<UserCore>, Partial<UserCore>>({
      query: (body) => ({
        url: `/users/user-core`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [{ type: "User", id: "CORE" }],
    }),

    getUserPreferences: builder.query<ApiResponse<TPreferencesSchema>, void>({
      query: () => ({
        url: `/users/preference`,
        method: "GET",
      }),
      providesTags: [{ type: "User", id: "PREFERENCES" }],
    }),
    updateUserPreferences: builder.mutation<
      ApiResponse<TPreferencesSchema>,
      Partial<TPreferencesSchema>
    >({
      query: (body) => ({
        url: `/users/preference`,
        method: "POST",
        body,
      }),
      invalidatesTags: [{ type: "User", id: "PREFERENCES" }],
    }),
  }),
});

// 8. Export the auto-generated hooks for use in React components
export const {
  useUpdateExpertiseMutation,
  useGetExpertiseQuery,
  useGetUserCoreQuery,
  useUpdateUserCoreMutation,
  useGetUserPreferencesQuery,
  useUpdateUserPreferencesMutation,
} = userApi;
