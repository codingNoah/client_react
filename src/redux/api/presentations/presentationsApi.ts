import { createApi } from "@reduxjs/toolkit/query/react";
import { createBaseQueryWithReauth } from "@/redux/api/baseQueryWithReauth";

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
 	 isFavorite?: boolean;
}

export interface TemplateListResponse {
  items: TemplateItem[];
  nextCursor?: string | null;
}

export interface TemplateListParams {
  scope?: "public" | "org" | "mine";
  limit?: number;
  cursor?: string | null;
  category?: string;
  q?: string;
  favoritesOnly?: boolean;
}

export interface TemplateCategoryItem { id: string; name: string; count: number }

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

export interface TemplateCountsResponse {
  default: number;
  mine: number;
  favorites: number;
}

export const presentationsApi = createApi({
	reducerPath: 'presentationsApi',
	baseQuery: createBaseQueryWithReauth(import.meta.env.VITE_PRESENTATIONS_API_BASE_URL),
	tagTypes: ["Templates", "Presentations", "Favorites", "Assets"],
	endpoints: (builder) => ({
		// Counts for Default, Mine, Favorites
		getTemplateCounts: builder.query<TemplateCountsResponse, void>({
			query: () => ({ url: `templates/counts` }),
			transformResponse: (response: any): TemplateCountsResponse => {
				const data = response?.data ?? response ?? {};
				return {
					default: Number(data.default ?? 0),
					mine: Number(data.mine ?? 0),
					favorites: Number(data.favorites ?? 0),
				};
			},
			providesTags: ["Templates"],
		}),
		// Templates (paginated + filters)
		listTemplatesPaged: builder.query<TemplateListResponse, TemplateListParams | void>({
			query: (args) => ({
				url: `templates`,
				params: args ? {
					scope: args.scope ?? "public",
					limit: args.limit,
					cursor: args.cursor ?? undefined,
					category: args.category,
					q: args.q,
					favoritesOnly: args.favoritesOnly,
				} : undefined,
			}),
			transformResponse: (response: any): TemplateListResponse => {
				if (Array.isArray(response)) return { items: response as TemplateItem[], nextCursor: null };
				if (response && Array.isArray(response.items)) return { items: response.items as TemplateItem[], nextCursor: response.nextCursor ?? null };
				if (response && Array.isArray(response.data)) return { items: response.data as TemplateItem[], nextCursor: response.nextCursor ?? null };
				return { items: [], nextCursor: null };
			},
			providesTags: ["Templates"],
		}),

		// Template categories (pre-aggregated counts)
		listTemplateCategories: builder.query<TemplateCategoryItem[], { scope?: "public" | "org" | "mine"; favoritesOnly?: boolean } | void>({
			query: (args) => ({
				url: `templates/categories`,
				params: args ? { scope: args.scope ?? "public", favoritesOnly: args.favoritesOnly } : undefined,
			}),
			transformResponse: (response: any): TemplateCategoryItem[] => {
				if (Array.isArray(response)) return response as TemplateCategoryItem[];
				if (response && Array.isArray(response.items)) return response.items as TemplateCategoryItem[];
				if (response && Array.isArray(response.data)) return response.data as TemplateCategoryItem[];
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

		// Template content presigned URL
		getTemplateContentUrl: builder.query<{ url: string }, string>({
			query: (id) => `templates/${id}/content`,
			transformResponse: (response: any): { url: string } => (response?.data ?? response) as { url: string },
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
	 useListTemplatesPagedQuery,
	 useListTemplateCategoriesQuery,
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
 	 useGetTemplateCountsQuery,
	 useGetTemplateContentUrlQuery,
} = presentationsApi;

