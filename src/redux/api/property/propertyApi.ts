import { baseApi } from "@/redux/api/baseApi"; // 1. Import the central API
import type { ApiResponse } from "../type";
import type {
  CorePropertyType,
  DealStructureAPI,
  PropertyDocuments,
  Property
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
    propertyDocumentUpload: builder.mutation<
      ApiResponse<PropertyDocuments>,
      { data: Partial<PropertyDocuments>; id: string }
    >({
      query: (arg) => ({
        url: `/property-document/${arg.id}`,
        method: "PATCH",
        body: arg.data,
      }),
      invalidatesTags: (_, __, { id }) => [
        { type: "Property", id: `DOCUMENT_${id}` },
      ],
    }),

    getPropertyDocuments: builder.query<ApiResponse<PropertyDocuments>, string>(
      {
        query: (id) => ({
          url: `/property-document/${id}`,
          method: "GET",
        }),
        providesTags: (_, __, id) => [
          { type: "Property", id: `DOCUMENT_${id}` },
        ],
      },
    ),

    getPropertyDealStructure: builder.query<
      ApiResponse<DealStructureAPI>,
      string
    >({
      query: (id) => ({
        url: `/property-deal-structure/${id}`,
        method: "GET",
      }),
      providesTags: (_, __, id) => [
        { type: "Property", id: `DEAL_STRUCTURE_${id}` },
      ],
    }),
    updatePropertyDealStructure: builder.mutation<
      ApiResponse<DealStructureAPI>,
      { id: string; data: Partial<DealStructureAPI> }
    >({
      query: ({ id, data }) => ({
        url: `/property-deal-structure/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (_, __, { id }) => [
        { type: "Property", id: `DEAL_STRUCTURE_${id}` },
      ],
    }),
    getMyProperties: builder.query<
      ApiResponse<[Property]>,
      GetPropertiesQueryParams
    >({
      query: (params) => ({
        url: `/core-property`,
        method: "GET",
        params,
      }),
    }),
    getMyPropertiesStatistics: builder.query<
      ApiResponse<PropertyStatistics>,
      void
    >({
      query: () => ({
        url: `/property-statistics`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  useCreatePropertyMutation,
  useGetPropertyCoreForEditQuery,
  usePropertyCoreUpdateMutation,
  useGetPropertyDocumentsQuery,
  usePropertyDocumentUploadMutation,
  useGetPropertyDealStructureQuery,
  useUpdatePropertyDealStructureMutation,
  useGetMyPropertiesQuery,
  useGetMyPropertiesStatisticsQuery,
} = PropertyApi;
