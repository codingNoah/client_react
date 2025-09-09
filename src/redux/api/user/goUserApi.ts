import type { TExpertiseSchema } from "@/lib/schema/experticeSchema";
import {
  injectServiceEndpoints,
  type BaseEndpointBuilder,
} from "@/redux/api/baseApi"; // 1. Import the central API

export type searchMyConnectionsBody = {
  user_id: string;
  name: string;
  expertise: string;
  city: string;
};
// 2. Enhance the baseApi by injecting new endpoints
export const goUserApi = injectServiceEndpoints(
  "golang",
  (builder: BaseEndpointBuilder) => ({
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
          url: `connections?${searchParams.toString()}`,
          method: "GET",
        };
      },
    }),
  }),
);

// 8. Export the auto-generated hooks for use in React components
export const { useSearchMyConnectionsQuery } = goUserApi;
