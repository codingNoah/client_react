import {
  injectServiceEndpoints,
  type BaseEndpointBuilder,
} from "@/redux/api/baseApi";
import type {
  CompsResponse,
  CompsQueryParams,
  RunsResponse,
  RunsQueryParams,
  GenerateCompsRequest,
  GenerateCompsResponse,
  PinCompRequest,
  PinCompParams,
  PinnedCompsQueryParams,
} from "./compsTypes";

// Create the Comps API endpoints
export const CompsApi = injectServiceEndpoints(
  "comp", // Assuming the comps service is separate
  (builder: BaseEndpointBuilder) => ({
    // Get comps for a property
    getComps: builder.query<CompsResponse, CompsQueryParams>({
      query: (params) => ({
        url: "/v1/comps",
        method: "GET",
        params: {
          property_id: params.property_id,
          comp_type: params.comp_type,
          ...(params.source && { source: params.source }),
          ...(params.limit && { limit: params.limit }),
          ...(params.offset && { offset: params.offset }),
        },
      }),
      providesTags: (result, _error, params) => [
        { type: "Property" as const, id: `${params.property_id}-${params.comp_type}` },
        ...(result?.comps?.map((comp) => ({ type: "Property" as const, id: comp.propertyId })) || []),
      ],
    }),

    // Get run history for a property
    getRuns: builder.query<RunsResponse, RunsQueryParams>({
      query: (params) => ({
        url: "/v1/runs",
        method: "GET",
        params: {
          property_id: params.property_id,
          comp_type: params.comp_type,
          ...(params.limit && { limit: params.limit }),
          ...(params.offset && { offset: params.offset }),
        },
      }),
      providesTags: (result, _error, params) => [
        { type: "Property" as const, id: `${params.property_id}-${params.comp_type}-runs` },
        ...(result?.runs?.map((run) => ({ type: "Property" as const, id: run.runId })) || []),
      ],
    }),

    // Trigger a new comps run (if this endpoint exists)
    triggerCompsRun: builder.mutation<
      { runId: string },
      { property_id: string; comp_type: string }
    >({
      query: (params) => ({
        url: "/v1/runs",
        method: "POST",
        body: params,
      }),
      invalidatesTags: (_result, _error, params) => [
        { type: "Property" as const, id: `${params.property_id}-${params.comp_type}-runs` },
        { type: "Property" as const, id: `${params.property_id}-${params.comp_type}` },
      ],
    }),

    // Generate comps using the new endpoint
    generateComps: builder.mutation<GenerateCompsResponse, GenerateCompsRequest>({
      query: (request) => ({
        url: "/v1/comps/generate",
        method: "POST",
        body: request,
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      invalidatesTags: (_result, _error, request) => [
        { type: "Property" as const, id: `${request.subject.propertyId}-${request.options.compType}-runs` },
        { type: "Property" as const, id: `${request.subject.propertyId}-${request.options.compType}` },
      ],
    }),

    // Pin/unpin a comp
    pinComp: builder.mutation<void, PinCompParams & PinCompRequest>({
      query: ({ property_id, comp_type, address, pinned }) => ({
        url: "/v1/comps/pin",
        method: "PATCH",
        params: {
          property_id,
          comp_type,
          address,
        },
        body: { pinned },
        headers: {
          'Content-Type': 'application/json',
        },
      }),
      invalidatesTags: (_result, _error, params) => [
        { type: "Property" as const, id: `${params.property_id}-${params.comp_type}` },
        { type: "Property" as const, id: `${params.property_id}-${params.comp_type}-pinned` },
      ],
    }),

    // Get pinned comps
    getPinnedComps: builder.query<CompsResponse, PinnedCompsQueryParams>({
      query: (params) => ({
        url: "/v1/comps/pinned",
        method: "GET",
        params: {
          property_id: params.property_id,
          comp_type: params.comp_type,
          ...(params.limit && { limit: params.limit }),
          ...(params.offset && { offset: params.offset }),
        },
      }),
      providesTags: (result, _error, params) => [
        { type: "Property" as const, id: `${params.property_id}-${params.comp_type}-pinned` },
        ...(result?.comps?.map((comp) => ({ type: "Property" as const, id: comp.propertyId })) || []),
      ],
    }),
  }),
);

// Export the hooks
export const {
  useGetCompsQuery,
  useGetRunsQuery,
  useTriggerCompsRunMutation,
  useGenerateCompsMutation,
  usePinCompMutation,
  useGetPinnedCompsQuery,
} = CompsApi;
