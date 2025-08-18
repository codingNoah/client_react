import { baseApi } from "@/redux/api/baseApi"; // 1. Import the central API
import type { ApiResponse } from "../type";
import type { CorePropertyType } from "./propertyTypes";

// Define the type for the property data
type PropertyData = {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  dealType: string;
  location: string;
};

// 2. Enhance the baseApi by injecting new endpoints
export const PropertyApi = baseApi.injectEndpoints({
  // 3. Define the endpoints for this slice
  endpoints: (builder) => ({
    // Create a new property listing
    createProperty: builder.mutation<
      ApiResponse<CorePropertyType>,
      PropertyData
    >({
      query: (data) => ({
        url: "/core-property",
        method: "POST",
        body: data,
      }),
    }),
    getPropertyCoreForEdit: builder.query<
      ApiResponse<CorePropertyType>,
      string
    >({
      query: (id) => ({
        url: `/core-property/${id}`,
        method: "GET",
      }),
      providesTags: (_, __, id) => [{ type: "Property", id: `CORE_${id}` }],
    }),
    propertyCoreUpdate: builder.mutation<
      ApiResponse<CorePropertyType>,
      { data: Partial<CorePropertyType>; id: string }
    >({
      query: (arg) => ({
        url: `/core-property/${arg.id}`,
        method: "PATCH",
        body: arg.data,
      }),
      invalidatesTags: (_, __, arg) => [
        { type: "Property", id: `CORE_${arg.id}` },
      ],
    }),
  }),
});

export const {
  useCreatePropertyMutation,
  useGetPropertyCoreForEditQuery,
  usePropertyCoreUpdateMutation,
} = PropertyApi;
