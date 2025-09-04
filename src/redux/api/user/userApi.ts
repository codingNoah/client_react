import type { TExpertiseSchema } from "@/lib/schema/experticeSchema";
import { baseApi } from "@/redux/api/baseApi"; // 1. Import the central API
import type { ApiResponse } from "../type";
import type { UserCore } from "../auth/userSlice";
import type { TPreferencesSchema } from "@/modules/setting/libs/type";
type ExpertiseeApi = {
  userID: string;
  expertise: TExpertiseSchema;
};

export type Connection = {
  follower: UserCore;
  followee: UserCore;
  follower_id: string;
  followee_id: string;
  request_made_by: string;
  status: string;
  message: any;
  created_at: number;
  accepted_at: number;
  updated_at: any;
  direction: string;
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
    getExpertiseById: builder.query<
      ApiResponse<ExpertiseeApi>,
      { userId: string }
    >({
      query: ({ userId }) => ({
        url: `/users/other-user/expertise/${userId}`,
        method: "GET",
      }),
      providesTags: (_, __, { userId }) => [
        { type: "User", id: `EXPERTISE-${userId}` },
      ],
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

    getMyConnections: builder.query<ApiResponse<Connection[]>, void>({
      query: () => ({
        url: "/connections/my-connections",
        method: "GET",
      }),
      providesTags: [{ type: "User", id: "CONNECTIONS" }],
    }),
    getUserCoreById: builder.query<
      ApiResponse<{
        user: UserCore;
        connection: Connection | null;
      }>,
      { userId: string }
    >({
      query: ({ userId }) => ({
        url: `/users/user-core/${userId}`,
        method: "GET",
      }),
      providesTags: (_, __, { userId }) => [
        { type: "User", id: `CORE-${userId}` },
      ],
    }),
    

    getCrmConnectionStatus: builder.query<
      ApiResponse<{
        location_id: string;
        location_name: string;
      }>,
      { userId: string }
    >({
      query: ({ userId}) => {
        if (!userId) {
          throw new Error('User ID is required');
        }
        return {
          url: `${import.meta.env.VITE_INTEGRATION_API_BASE_URL}/user-crm/isconnected?user_id=${userId}`,
          method: "GET",
        };
      },
      transformResponse: (response: ApiResponse<{ location_id: string; location_name: string }>) => {
        console.log('CRM Connection Status - Location ID:', response.data?.location_id);
        console.log('CRM Connection Status - Location Name:', response.data?.location_name);
        return response;
      },
      providesTags: [{ type: "User", id: "CRM_STATUS" }],
    }),
  }),
});

// 8. Export the auto-generated hooks for use in React components
export const {
  useUpdateExpertiseMutation,
  useGetExpertiseQuery,
  useGetExpertiseByIdQuery,
  useGetUserCoreQuery,
  useUpdateUserCoreMutation,
  useGetUserPreferencesQuery,
  useUpdateUserPreferencesMutation,
  useGetMyConnectionsQuery,
  useGetUserCoreByIdQuery,
  useGetCrmConnectionStatusQuery,
} = userApi;
