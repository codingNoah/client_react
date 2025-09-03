import { baseApi } from "@/redux/api/baseApi"; // 1. Import the central API
import type { ApiResponse } from "../type";
import type {
  CorePropertyType,
  DealStructureAPI,
  PropertyDocuments,
  Property,
  PropertyNote,
  SharedPropertyUsers,
} from "./propertyTypes";
import type { TDealStructure } from "@/modules/property-listing/lib/dealStructureType";

// Define the type for the property data
type PropertyData = {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  dealType: string;
  location: string;
};

type PropertyStatistics = {
  draftCount: { count: number };
  publishedCount: { count: number };
  savedPropertyCount: { count: number };
  sharedPropertyCount: { count: number };
};

type GetPropertiesQueryParams = {
  status?: string;
  limit?: number;
};
type BuyerState = {
  id: string; // rangeKey
  buyerID: string; // hashKey
  buyBoxCount: number; // default 0
  state: string; // required
  createdAt?: Date; // added by timestamps
  updatedAt?: Date; // added by timestamps
};

export type BuyerDetail = {
  buyerID: string; // hashKey
  phoneNumber: number; // default 0
  userID: number; // default 0
  email: string; // required
  firstName: string; // required
  lastName: string; // required
  createdAt?: Date; // added by timestamps
  updatedAt?: Date; // added by timestamps
};

// 2. Enhance the baseApi by injecting new endpoints
export const BuyBoxApi = baseApi.injectEndpoints({
  // 3. Define the endpoints for this slice
  endpoints: (builder) => ({
    getBuyerStates: builder.query<ApiResponse<BuyerState[]>, string>({
      query: (buyerID) => ({
        url: `/buyer-states/${buyerID}`,
        method: "GET",
      }),
    }),
    getBuyerDetail: builder.query<ApiResponse<BuyerDetail[]>, string>({
      query: (buyerID) => ({
        url: `/user-buyer/detail/${buyerID}`,
        method: "GET",
      }),
    }),
  }),
});

export const { useGetBuyerStatesQuery, useGetBuyerDetailQuery } = BuyBoxApi;
