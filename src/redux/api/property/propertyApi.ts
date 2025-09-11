import {
  injectServiceEndpoints,
  type BaseEndpointBuilder,
} from "@/redux/api/baseApi"; // Updated to use service-aware injector
import type { ApiResponse } from "../type";
import type {
  CorePropertyType,
  DealStructureAPI,
  PropertyDocuments,
  Property,
  PropertyNote,
  SharedPropertyUsers,
  PermissionItem,
  SharedProperty,
} from "./propertyTypes";

// Define the type for the property data
type PropertyData = {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  dealType: string;
  location: string;
};
type CreatePropertyNote = {
  text: string;
  propertyID: string;
};

type CreateSharedProperty = {
  propertyID: string;
  userID: string;
  ownerID: string;
};
type UpdatePropertyNote = {
  id: string;
  text: string;
  propertyID: string;
};

type PropertyStatistics = {
  draftCount: { count: number };
  publishedCount: { count: number };
  savedPropertyCount: { count: number };
  sharedPropertyCount: { count: number };
};

type GetPropertiesQueryParams = {
  status?: string;
  ownership?: string;
  limit?: number;
};

// 2. Enhance the baseApi by injecting new endpoints
export const PropertyApi = injectServiceEndpoints(
  "core",
  (builder: BaseEndpointBuilder) => ({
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
      ApiResponse<[SharedProperty]>,
      GetPropertiesQueryParams
    >({
      query: (params) => {
        const searchParams = new URLSearchParams();

        if (params.status) searchParams.append("status", params.status);
        if (params.ownership)
          searchParams.append("ownership", params.ownership);
        if (params.limit !== undefined)
          searchParams.append("limit", params.limit.toString());
        const queryString = searchParams.toString();
        return {
          url: `/shared-property${queryString ? `?${queryString}` : ""}`,
          method: "GET",
        };
      },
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
    createPropertyNote: builder.mutation<
      ApiResponse<PropertyNote>,
      CreatePropertyNote
    >({
      query: (data) => ({
        url: `/property-note`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_, __, { propertyID }) => [
        { type: "Property", id: `PropertyNote-${propertyID}` },
      ],
    }),

    updatePropertyNote: builder.mutation<
      ApiResponse<PropertyNote>,
      UpdatePropertyNote
    >({
      query: (data) => ({
        url: `/property-note/${data.propertyID}/${data.id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (_, __, { propertyID }) => [
        { type: "Property", id: `PropertyNote-${propertyID}` },
      ],
    }),

    getPropertyNotes: builder.query<ApiResponse<PropertyNote[]>, string>({
      query: (propertyID) => ({
        url: `/property-notes/${propertyID}`,
        method: "GET",
      }),
      providesTags: (_, __, propertyID) => [
        { type: "Property", id: `PropertyNote-${propertyID}` },
      ],
    }),
    getSharedPropertyUsers: builder.query<
      ApiResponse<[SharedPropertyUsers]>,
      { propertyID: string }
    >({
      query: ({ propertyID }) => ({
        url: `/shared-property/${propertyID}`,
        method: "GET",
      }),
      providesTags: (_, __, { propertyID }) => {
        return [{ type: "Property", id: `SHARED_USERS_${propertyID}` }];
      },
    }),
    addUserToDeal: builder.mutation<
      ApiResponse<SharedProperty>,
      CreateSharedProperty
    >({
      query: (data) => {
        return {
          url: `/shared-property`,
          method: "POST",
          body: data,
        };
      },
      invalidatesTags: (_, __, { propertyID }) => [
        { type: "Property", id: `SHARED_USERS_${propertyID}` },
      ],
    }),

    getPropertyUsersPermissions: builder.query<
      ApiResponse<[PermissionItem]>,
      string
    >({
      query: (propertyID) => ({
        url: `/properties/${propertyID}/permissions`,
        method: "GET",
      }),
    }),

    deleteSharedUserProperty: builder.mutation<
      ApiResponse<null>,
      { propertyID: string; userID: string }
    >({
      query: ({ propertyID, userID }) => ({
        url: `/shared-property/remove/${propertyID}/${userID}`,
        method: "DELETE",
      }),
    }),
    updateUserPropertyPermission: builder.mutation<
      ApiResponse<PermissionItem>,
      PermissionItem
    >({
      query: (data) => {
        return {
          url: `/properties/${data.ResourceId}/permissions/${data.PrincipalId}`,
          method: "POST",
          body: data,
        };
      },
    }),
  }),
);

export const {
  useCreatePropertyNoteMutation,
  useUpdateUserPropertyPermissionMutation,
  useAddUserToDealMutation,
  useUpdatePropertyNoteMutation,
  useCreatePropertyMutation,
  useGetPropertyCoreForEditQuery,
  usePropertyCoreUpdateMutation,
  useGetPropertyDocumentsQuery,
  usePropertyDocumentUploadMutation,
  useGetPropertyDealStructureQuery,
  useUpdatePropertyDealStructureMutation,
  useGetMyPropertiesQuery,
  useGetMyPropertiesStatisticsQuery,
  useGetPropertyNotesQuery,
  useGetSharedPropertyUsersQuery,
  useDeleteSharedUserPropertyMutation, // 👈 added
  useGetPropertyUsersPermissionsQuery,
} = PropertyApi;
