import type { TExpertiseSchema } from "@/lib/schema/experticeSchema";
import { baseApi } from "@/redux/api/baseApi"; // 1. Import the central API
import type { ApiResponse } from "../type";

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
    createProperty: builder.mutation<ApiResponse, PropertyData>({
      query: (data) => ({
        url: "/core-property",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const { useCreatePropertyMutation } = PropertyApi;
