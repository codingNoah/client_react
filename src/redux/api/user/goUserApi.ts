import type { TExpertiseSchema } from "@/lib/schema/experticeSchema";
import { baseApi } from "@/redux/api/baseApi"; // 1. Import the central API
import type { ApiResponse } from "../type";
import type { UserCore } from "../auth/userSlice";
import type { TPreferencesSchema } from "@/modules/setting/libs/type";
import { goBaseApi } from "../goBaseApi";
type ExpertiseeApi = {
  userID: string;
  expertise: TExpertiseSchema;
};

export type searchMyConnectionsBody = {
  user_id: string;
  name: string;
  expertise: string;
  city: string;
};
// 2. Enhance the baseApi by injecting new endpoints
export const goUserApi = goBaseApi.injectEndpoints({
  // 3. Define the endpoints for this slice
  endpoints: (builder) => ({
    // === MUTATION: For changing data ===

    searchMyConnections: builder.query<
      any,
      { user_id: string; name?: string; expertise?: string; city?: string }
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();

        if (params.user_id) searchParams.append("user_id", params.user_id);
        if (params.name) searchParams.append("name", params.name);
        if (params.expertise)
          searchParams.append("expertise", params.expertise);
        if (params.city) searchParams.append("city", params.city);

        return {
          url: `/api/connections?${searchParams.toString()}`,
          method: "GET",
        };
      },
    }),
  }),
});

// 8. Export the auto-generated hooks for use in React components
export const { useSearchMyConnectionsQuery } = goUserApi;
