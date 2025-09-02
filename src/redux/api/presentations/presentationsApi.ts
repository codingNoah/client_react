import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/redux/store";

// Types aligned with backend docs
export interface TemplateItem {
	 id: string;
	 name: string;
	 ownerId: string;
	 visibility: "public" | "org" | "private";
	 thumbnailUrl?: string;
	 s3Key: string;
	 pageCount: number;
	 category?: string;
	 tags?: string[];
	 createdAt: string;
	 updatedAt: string;
	 version: number;
}

export interface PresentationItemMeta {
	 id: string;
	 name: string;
	 ownerId: string;
	 propertyId?: string;
	 sourceTemplateId?: string | null;
	 thumbnailUrl?: string;
	 s3Key: string;
	 s3VersionId: string;
	 isArchived: boolean;
	 viewCount?: number;
	 createdAt: string;
	 updatedAt: string;
	 version: number;
}

export interface PresentationContentEnvelope {
	 schemaVersion: string;
	 derivedFromTemplateId?: string;
	 slides: any[]; // Frontend has its own TS types; keep as any to avoid tight coupling
}

export const presentationsApi = createApi({
	reducerPath: 'presentationsApi',
	baseQuery: fetchBaseQuery({
		baseUrl: 'https://zov84imhub.execute-api.us-east-2.amazonaws.com',
		prepareHeaders: (headers, { getState }) => {
			const token = (getState() as RootState).auth.token?.idToken;
			if (token) {
				headers.set('Authorization', `Bearer ${token}`);
			}
			return headers;
		},
	}),
	tagTypes: ["Templates", "Presentations", "Favorites", "Assets"],
	endpoints: (builder) => ({
		// Templates
		listTemplates: builder.query<TemplateItem[], { scope: "public" | "org" | "mine" } | void>({
			query: (args) => ({
				url: `templates`,
				params: args ? { scope: args.scope } : undefined,
			}),
			transformResponse: (response: any): TemplateItem[] => {
				if (Array.isArray(response)) return response as TemplateItem[];
				if (response && Array.isArray(response.items)) return response.items as TemplateItem[];
				if (response && Array.isArray(response.data)) return response.data as TemplateItem[];
				return [];
			},
			providesTags: ["Templates"],
		}),

		getTemplateById: builder.query<TemplateItem, string>({
			query: (id) => `templates/${id}`,
			transformResponse: (response: any): TemplateItem => {
				return (response?.data ?? response) as TemplateItem;
			},
			providesTags: (_result, _err, id) => [{ type: "Templates", id }],
		}),

		createTemplate: builder.mutation<TemplateItem, { name: string; visibility: "public" | "org" | "private"; templateJson: object; idempotencyKey?: string }>(
			{
				query: ({ idempotencyKey, ...body }) => ({
					url: `templates`,
					method: "POST",
					headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
					body,
				}),
				transformResponse: (response: any): TemplateItem => (response?.data ?? response) as TemplateItem,
				invalidatesTags: ["Templates"],
			}
		),

		updateTemplate: builder.mutation<TemplateItem, { id: string; patch: Partial<Pick<TemplateItem, "name" | "visibility" | "category" | "tags">>; expectedVersion: number }>(
			{
				query: ({ id, patch, expectedVersion }) => ({
					url: `templates/${id}`,
					method: "PATCH",
					headers: { "If-Match": String(expectedVersion) },
					body: patch,
				}),
				transformResponse: (response: any): TemplateItem => (response?.data ?? response) as TemplateItem,
				invalidatesTags: (_result, _err, arg) => [{ type: "Templates", id: arg.id }],
			}
		),

		deleteTemplate: builder.mutation<{ success: boolean }, string>({
			query: (id) => ({ url: `templates/${id}`, method: "DELETE" }),
			invalidatesTags: ["Templates"],
		}),

		// Presentations
		listPresentations: builder.query<PresentationItemMeta[], { propertyId?: string } | void>({
			query: (args) => ({ url: `presentations`, params: args?.propertyId ? { propertyId: args.propertyId } : undefined }),
			transformResponse: (response: any): PresentationItemMeta[] => {
				if (Array.isArray(response)) return response as PresentationItemMeta[];
				if (response && Array.isArray(response.items)) return response.items as PresentationItemMeta[];
				if (response && Array.isArray(response.data)) return response.data as PresentationItemMeta[];
				return [];
			},
			providesTags: ["Presentations"],
		}),

		getPresentationByPropertyId: builder.query<PresentationItemMeta[], string>({
			query: (propertyId) => `presentations?propertyId=${encodeURIComponent(propertyId)}`,
			transformResponse: (response: any): PresentationItemMeta[] => {
				if (Array.isArray(response)) return response as PresentationItemMeta[];
				if (response && Array.isArray(response.items)) return response.items as PresentationItemMeta[];
				if (response && Array.isArray(response.data)) return response.data as PresentationItemMeta[];
				return [];
			},
			providesTags: ["Presentations"],
		}),

		updatePresentation: builder.mutation<PresentationItemMeta, { id: string; patch: Partial<Pick<PresentationItemMeta, "name" | "propertyId" | "isArchived" | "version" >>; expectedVersion: number; idempotencyKey?: string }>(
			{
				query: ({ id, patch, expectedVersion, idempotencyKey }) => ({
					url: `presentations/${id}`,
					method: "PATCH",
					headers: {
						"If-Match": String(expectedVersion),
						...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
					},
					body: patch,
				}),
				transformResponse: (response: any): PresentationItemMeta => (response?.data ?? response) as PresentationItemMeta,
				invalidatesTags: (_result, _err, arg) => [{ type: "Presentations", id: arg.id }],
			}
		),

		createPresentation: builder.mutation<PresentationItemMeta, { name: string; propertyId?: string; sourceTemplateId?: string; hydrationData?: Record<string, any>; idempotencyKey?: string }>(
			{
				query: ({ idempotencyKey, ...body }) => ({
					url: `presentations`,
					method: "POST",
					headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
					body,
				}),
				transformResponse: (response: any): PresentationItemMeta => (response?.data ?? response) as PresentationItemMeta,
				invalidatesTags: ["Presentations"],
			}
		),

		getPresentationById: builder.query<PresentationItemMeta, string>({
			query: (id) => `presentations/${id}`,
			transformResponse: (response: any): PresentationItemMeta => (response?.data ?? response) as PresentationItemMeta,
			providesTags: (_result, _err, id) => [{ type: "Presentations", id }],
		}),

		// Content endpoints
		getPresentationContentUrl: builder.query<{ url: string; s3VersionId: string }, string>({
			query: (id) => `presentations/${id}/content`,
			transformResponse: (response: any): { url: string; s3VersionId: string } => (response?.data ?? response) as { url: string; s3VersionId: string },
			providesTags: (_result, _err, id) => [{ type: "Presentations", id }],
		}),

		putPresentationContent: builder.mutation<PresentationItemMeta, { id: string; content: PresentationContentEnvelope; s3VersionId: string; idempotencyKey?: string }>(
			{
				query: ({ id, content, s3VersionId, idempotencyKey }) => ({
					url: `presentations/${id}/content`,
					method: "PUT",
					headers: {
						"If-Match": s3VersionId,
						...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
					},
					body: content,
				}),
				transformResponse: (response: any): PresentationItemMeta => (response?.data ?? response) as PresentationItemMeta,
				invalidatesTags: (_result, _err, arg) => [{ type: "Presentations", id: arg.id }],
			}
		),

		archivePresentation: builder.mutation<{ success: boolean }, string>({
			query: (id) => ({ url: `presentations/${id}`, method: "DELETE" }),
			invalidatesTags: ["Presentations"],
		}),

		// Favorites
		favoriteTemplate: builder.mutation<{ success: boolean }, string>({
			query: (templateId) => ({ url: `users/me/favorites/${templateId}`, method: "PUT" }),
			transformResponse: (response: any): { success: boolean } => (response?.data ?? response) as { success: boolean },
			invalidatesTags: ["Favorites", "Templates"],
		}),

		unfavoriteTemplate: builder.mutation<{ success: boolean }, string>({
			query: (templateId) => ({ url: `users/me/favorites/${templateId}`, method: "DELETE" }),
			transformResponse: (response: any): { success: boolean } => (response?.data ?? response) as { success: boolean },
			invalidatesTags: ["Favorites", "Templates"],
		}),

		// Assets
		getUploadUrl: builder.mutation<{ url: string; assetId: string }, { contentType: string } | void>({
			query: (body) => ({ url: `assets/upload-url`, method: "POST", body }),
			transformResponse: (response: any): { url: string; assetId: string } => (response?.data ?? response) as { url: string; assetId: string },
			invalidatesTags: ["Assets"],
		}),

		// Thumbnails - presigned PUT url (preferred)
		getThumbnailUploadUrl: builder.mutation<
			{ key: string; url: string; contentType: string; publicUrl?: string },
			{ kind: "template" | "presentation"; id: string; contentType: string }
		>({
			query: (body) => ({ url: `thumbnails/upload-url`, method: "POST", body }),
			transformResponse: (response: any) => (response?.data ?? response) as { key: string; url: string; contentType: string; publicUrl?: string },
		}),

		// Thumbnails - legacy upload fallback
		uploadThumbnail: builder.mutation<{ success: boolean; url?: string }, { base64Image: string; contentType?: string; kind: "template" | "presentation"; id: string }>(
			{
				query: (body) => ({ url: `thumbnails/upload`, method: "POST", body }),
				transformResponse: (response: any): { success: boolean; url?: string } => (response?.data ?? response) as { success: boolean; url?: string },
			}
		),
	}),
});

export const {
	 useListTemplatesQuery,
	 useGetTemplateByIdQuery,
	 useCreateTemplateMutation,
	 useUpdateTemplateMutation,
	 useDeleteTemplateMutation,
	 useListPresentationsQuery,
	 useCreatePresentationMutation,
	 useGetPresentationByIdQuery,
	 useGetPresentationContentUrlQuery,
	 usePutPresentationContentMutation,
	 useUpdatePresentationMutation,
	 useGetPresentationByPropertyIdQuery,
	 useArchivePresentationMutation,
	 useFavoriteTemplateMutation,
	 useUnfavoriteTemplateMutation,
	 useGetUploadUrlMutation,
	 useGetThumbnailUploadUrlMutation,
	 useUploadThumbnailMutation,
} = presentationsApi;

