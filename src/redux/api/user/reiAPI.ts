import {
  injectServiceEndpoints,
  type BaseEndpointBuilder,
} from "@/redux/api/baseApi"; // Updated to use service-aware injector
import type { ApiResponse } from "../type";
import type { TUserProfile } from "./userType";

type ReiDirectoryQueryParams = {
  name?: string;
  city?: string;
  expertise?: string;
};

export const userSearch = injectServiceEndpoints(
  "golang",
  (builder: BaseEndpointBuilder) => ({
    reiDirectory: builder.query<
      ApiResponse<{
        lastEvaluatedKey: string | null | undefined;
        data: TUserProfile[];
      }>,
      ReiDirectoryQueryParams | void
    >({
      query: (args) => {
        const params = new URLSearchParams();
        params.set("limit", "100");
        if (args?.name) params.set("name", args.name);
        if (args?.city) params.set("city", args.city);
        if (args?.expertise) params.set("expertise", args.expertise);

        const qs = params.toString();
        return {
          url: `/reidirectory${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
    }),
  }),
);

export const { useReiDirectoryQuery } = userSearch;
