import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Star, Eye, Play, Save, ChevronDown } from 'lucide-react';
import { usePutPresentationContentMutation, useGetPresentationContentUrlQuery, useCreateTemplateMutation, useCreatePresentationMutation, useUploadThumbnailMutation, useGetThumbnailUploadUrlMutation, useUpdatePresentationMutation, useGetPresentationByIdQuery } from '@/redux/api/presentations/presentationsApi';
import { useReportsStore } from '@/modules/reports-slide/hooks/useReportsStore';
import MobileLogo from "@/assets/images/homedipo_icon.svg"; 
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"


interface AppHeaderProps{
  setTitle: (title: string) => void; // ✅ Correct function type
  title:string;
}
export function AppHeader({setTitle,title}:AppHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const { presentationId, slides, setError, setServerVersion, setPresentationMeta, setLoading } = useReportsStore();
  const [putContent, { isLoading: isSaving }] = usePutPresentationContentMutation();
  const [createTemplate, { isLoading: isCreatingTemplate }] = useCreateTemplateMutation();
  const [createPresentation, { isLoading: isCreatingPresentation }] = useCreatePresentationMutation();
  const [uploadThumbnail] = useUploadThumbnailMutation();
  const [getThumbnailUploadUrl] = useGetThumbnailUploadUrlMutation();
  const [updatePresentation, { isLoading: isRenaming }] = useUpdatePresentationMutation();
  const { data: presentationMeta, refetch: refetchContentMeta } = useGetPresentationByIdQuery(presentationId!, { skip: !presentationId });
  // Fetch latest presigned URL and version if we have an id
  const { data: contentMeta } = useGetPresentationContentUrlQuery(presentationId!, { skip: !presentationId });

  // rename handled in handleBlur via updatePresentation mutation; no-op helper removed
  const handleBlur = async () => {
    setIsEditing(false);
    if (!presentationId) return;
    try {
      setLoading(true);
      // optimistic best-effort: try with version=1, backend should return current on success
      const res = await updatePresentation({ id: presentationId, patch: { name: title }, expectedVersion: 1, idempotencyKey: crypto.randomUUID() }).unwrap();
      setPresentationMeta({ presentationId: res.id, s3VersionId: contentMeta?.s3VersionId || '', presentationName: res.name });
    } catch (err: any) {
      if (err?.status === 409 || err?.status === 412 || err?.status === 400) {
        try {
          // Fetch current version via get by id query refresh using fetch
          const version = presentationMeta?.version ?? 1;
          const res2 = await updatePresentation({ id: presentationId, patch: { name: title, version }, expectedVersion: version, idempotencyKey: crypto.randomUUID() }).unwrap();
          setPresentationMeta({ presentationId: res2.id, s3VersionId: contentMeta?.s3VersionId || '', presentationName: res2.name });
        } catch (e) {
          console.error('Rename retry failed', e);
        }
      }
    } finally {
      setLoading(false);
    }
  };
  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      await handleBlur();
    }
  };

  const handleSave = async () => {
    const attempt = async (s3VersionId: string, id: string) => {
      const result = await putContent({
        id,
        s3VersionId,
        content: { schemaVersion: '1.0', slides: slides as any[] },
        idempotencyKey: crypto.randomUUID(),
      }).unwrap();
      if (result?.s3VersionId) setServerVersion(result.s3VersionId);
      return result;
    };
    try {
      setLoading(true);
      if (!presentationId) {
        const name = title || 'Untitled Presentation';
        const meta = await createPresentation({ name, idempotencyKey: crypto.randomUUID() }).unwrap();
        const updated = await attempt(meta.s3VersionId, meta.id);
        setPresentationMeta({ presentationId: meta.id, s3VersionId: updated?.s3VersionId || meta.s3VersionId, presentationName: name });
      } else {
        if (!contentMeta?.s3VersionId) {
          const refreshed = await refetchContentMeta();
          const s3v = (refreshed?.data as any)?.s3VersionId;
          if (!s3v) throw new Error('Missing version for save');
          await attempt(s3v, presentationId);
        } else {
          await attempt(contentMeta.s3VersionId, presentationId);
        }
      }
    } catch (err: any) {
      if (err?.status === 409 || err?.status === 412) {
        try {
          const refreshed = await refetchContentMeta();
          const s3v = (refreshed?.data as any)?.s3VersionId;
          if (!s3v) throw err;
          await attempt(s3v, presentationId!);
          return;
        } catch (e) {
          console.error('Retry after version mismatch failed', e);
        }
      }
      setError('Failed to save. Please refresh and try again.');
      console.error('Save failed', err);
    } finally {
      setLoading(false);
    }
  };

  const dataUrlToBlob = (dataUrl: string, contentType: string) => {
    const parts = dataUrl.split(',');
    const byteString = atob(parts[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
    return new Blob([ab], { type: contentType });
  };

  const saveAsTemplate = async () => {
    try {
      setLoading(true);
      const { buildTemplateContent, generateSlideThumbnail } = await import('../utils/normalize');
      const content = buildTemplateContent(slides as any);
      const name = title || 'Untitled Template';
      const visibility: 'public' | 'org' | 'private' = 'private';
      const tpl = await createTemplate({ name, visibility, templateJson: content, idempotencyKey: crypto.randomUUID() }).unwrap();
      // upload thumbnail (presigned preferred)
      const first = (slides as any[])[0];
      if (first) {
        const jpeg = await generateSlideThumbnail(first);
        try {
          const presign = await getThumbnailUploadUrl({ kind: 'template', id: tpl.id, contentType: 'image/jpeg' }).unwrap();
          const blob = dataUrlToBlob(jpeg, 'image/jpeg');
          await fetch(presign.url, { method: 'PUT', headers: { 'Content-Type': presign.contentType }, body: blob });
        } catch (e) {
          // fallback to legacy endpoint
          await uploadThumbnail({ base64Image: jpeg, contentType: 'image/jpeg', kind: 'template', id: tpl.id }).unwrap();
        }
      }
    } catch (err) {
      console.error('Save as Template failed', err);
      setError('Failed to save template.');
    } finally {
      setLoading(false);
    }
  };

  const saveAsPresentation = async () => {
    try {
      setLoading(true);
      const { buildPresentationContent, generateSlideThumbnail } = await import('../utils/normalize');
      const name = title || 'Untitled Presentation';
      // 1) Create presentation metadata (from scratch)
      const meta = await createPresentation({ name, idempotencyKey: crypto.randomUUID() }).unwrap();
      // 2) Put content with optimistic concurrency (use returned s3VersionId)
      const content = buildPresentationContent(slides as any);
      const updated = await putContent({ id: meta.id, s3VersionId: meta.s3VersionId, content, idempotencyKey: crypto.randomUUID() }).unwrap();
      // 3) Update store meta so future saves use same record
      setPresentationMeta({ presentationId: meta.id, s3VersionId: updated?.s3VersionId || meta.s3VersionId, presentationName: name });
      // 4) Upload thumbnail
      const first = (slides as any[])[0];
      if (first) {
        const jpeg = await generateSlideThumbnail(first);
        try {
          const presign = await getThumbnailUploadUrl({ kind: 'presentation', id: meta.id, contentType: 'image/jpeg' }).unwrap();
          const blob = dataUrlToBlob(jpeg, 'image/jpeg');
          await fetch(presign.url, { method: 'PUT', headers: { 'Content-Type': presign.contentType }, body: blob });
        } catch (e) {
          await uploadThumbnail({ base64Image: jpeg, contentType: 'image/jpeg', kind: 'presentation', id: meta.id }).unwrap();
        }
      }
    } catch (err) {
      console.error('Save as Presentation failed', err);
      setError('Failed to save presentation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={cn(
        "flex h-12 items-center justify-between bg-card"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded">
          <img src={MobileLogo} className="h-10 w-auto" />
        </div>

        <div className="flex flex-col">
          {isEditing ? (
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
              autoFocus
              className="text-sm font-medium text-foreground bg-transparent border-b border-gray-300 focus:outline-none focus:border-blue-500"
            />
          ) : (
            <h1
              className="text-sm font-medium text-foreground cursor-pointer"
              onClick={() => setIsEditing(true)}
            >
              {title}
              {isRenaming && (
                <span className="ml-2 inline-flex items-center text-[10px] text-muted-foreground">
                  <svg className="h-3 w-3 animate-spin mr-1" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                  </svg>
                  Saving
                </span>
              )}
            </h1>
          )}
          <p className="text-xs text-muted-foreground">Last edited 2 minutes ago</p>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Star className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={handleSave} disabled={isSaving} aria-busy={isSaving}>
            {isSaving ? (
              <span className="flex items-center ml-6">
                <svg className="h-3 w-3 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-100" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-100" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
                <span className="ml-2 inline-flex items-center text-[10px] text-primary">
                  Saving
                </span>
              </span>
            ) : (
              <Save className="h-3 w-3" />
            )}
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        

        <Button variant="outline" size="sm" className="h-8 px-3 text-xs">
          <Eye className="mr-1 h-3 w-3" />
          Preview
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant='ghost' size="sm" className="h-8 px-4 text-xs bg-primary text-card" aria-busy={isSaving || isCreatingTemplate || isCreatingPresentation}>
              Save
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={saveAsTemplate} disabled={isCreatingTemplate} aria-busy={isCreatingTemplate}>
              {isCreatingTemplate ? (
                <svg className="mr-1 h-3 w-3 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              ) : (
                <Play className="mr-1 h-3 w-3" />
              )}
              Save as Template
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSave} disabled={isSaving} aria-busy={isSaving}>
              {isSaving ? (
                <svg className="mr-1 h-3 w-3 animate-spin" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
              ) : (
                <Play className="mr-1 h-3 w-3" />
              )}
              Save Presentation
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
       
      </div>
    </div>
  );
}
