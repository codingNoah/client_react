import {
  injectServiceEndpoints,
  type BaseEndpointBuilder,
} from "@/redux/api/baseApi"; // 1. Import the central API
import type { ApiResponse } from "../type";
import type { UserBaseApiResponse } from "../auth/userSlice";
import { store } from "@/redux/store";

export interface ConnectionUser {
  followeeId: string;
  followerId: string;
  userAPI: UserBaseApiResponse[];
  status: string;
  createdAt: string;
}

export type searchMyConnectionsBody = {
  name: string;
  expertise: string;
  city: string;
};
// 2. Enhance the baseApi by injecting new endpoints
export const goUserApi = injectServiceEndpoints(
  "golang",
  (builder: BaseEndpointBuilder) => ({
    searchMyConnections: builder.query<
      ApiResponse<ConnectionUser[]>,
      { name?: string; expertise?: string; city?: string }
    >({
      query: (params) => {
        const state = store.getState();
        const searchParams = new URLSearchParams();

        if (state.auth.user?.id)
          searchParams.append("user_id", state.auth.user.id);
        if (params.name) searchParams.append("name", params.name);
        if (params.expertise)
          searchParams.append("expertise", params.expertise);
        if (params.city) searchParams.append("city", params.city);

        return {
          url: `connections?${searchParams.toString()}`,
          method: "GET",
        };
      },
    }),
  }),
);

// 8. Export the auto-generated hooks for use in React components
export const { useSearchMyConnectionsQuery } = goUserApi;
