import type { TExpertiseSchema } from "@/lib/schema/experticeSchema";
import {
  injectServiceEndpoints,
  type BaseEndpointBuilder,
} from "@/redux/api/baseApi"; // Updated to use service-aware injector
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

export interface TUserProfile {
  id: string;
  name: string;
  firstName: string;
  location: string;
  email: string;
  hideEmail: boolean;
  phone: string;
  hideNumber: boolean;
  created: string;
  updatedAt: string;
  expertise: string;
}
// 2. Enhance the baseApi by injecting new endpoints
export const userApi = injectServiceEndpoints(
  "core",
  (builder: BaseEndpointBuilder) => ({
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
    // Send a connection request
    sendConnectionRequest: builder.mutation<
      ApiResponse<Connection>,
      { followee_id: string; message?: string }
    >({
      query: (body) => ({
        url: "/connections",
        method: "POST",
        body,
      }),
      invalidatesTags: (_res, _err, { followee_id }) => [
        { type: "User", id: `CONNECTION-${followee_id}` },
        { type: "User", id: "RECEIVED_CONNECTIONS" },
        { type: "User", id: `CORE-${followee_id}` },
      ],
    }),
    // Get my received (incoming pending) connection requests
    getMyReceivedConnectionRequests: builder.query<
      ApiResponse<Connection[]>,
      void
    >({
      query: () => ({
        url: "/connections/my-received-connections",
        method: "GET",
      }),
      providesTags: [{ type: "User", id: "RECEIVED_CONNECTIONS" }],
    }),
    // Update connection status (accept / reject etc.)
    updateConnectionStatus: builder.mutation<
      ApiResponse<{ updated_to: string }>,
      { otherUserId: string; newStatus: string }
    >({
      query: ({ otherUserId, newStatus }) => ({
        url: `/connections/${otherUserId}`,
        method: "PATCH",
        body: { newStatus },
      }),
      invalidatesTags: (_res, _err, { otherUserId }) => [
        { type: "User", id: `CONNECTION-${otherUserId}` },
        { type: "User", id: "RECEIVED_CONNECTIONS" },
        { type: "User", id: `CORE-${otherUserId}` },
      ],
    }),
    // Check single connection status between current user and given userId
    getConnectionStatus: builder.query<
      ApiResponse<Connection>,
      { userId: string }
    >({
      query: ({ userId }) => ({
        url: `/connections/is-connection/${userId}`,
        method: "GET",
      }),
      providesTags: (_res, _err, { userId }) => [
        { type: "User", id: `CONNECTION-${userId}` },
      ],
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
      query: ({ userId }) => {
        if (!userId) {
          throw new Error("User ID is required");
        }
        return {
          url: `${import.meta.env.VITE_INTEGRATION_API_BASE_URL}/user-crm/isconnected?user_id=${userId}`,
          method: "GET",
        };
      },
      transformResponse: (
        response: ApiResponse<{ location_id: string; location_name: string }>,
      ) => {
        console.log(
          "CRM Connection Status - Location ID:",
          response.data?.location_id,
        );
        console.log(
          "CRM Connection Status - Location Name:",
          response.data?.location_name,
        );
        return response;
      },
      providesTags: [{ type: "User", id: "CRM_STATUS" }],
    }),
  }),
);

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
  useSendConnectionRequestMutation,
  useGetMyReceivedConnectionRequestsQuery,
  useUpdateConnectionStatusMutation,
  useGetConnectionStatusQuery,
  useGetUserCoreByIdQuery,
  useGetCrmConnectionStatusQuery,
} = userApi;
