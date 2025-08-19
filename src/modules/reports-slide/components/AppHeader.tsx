import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/theme-provider';
import { Star, Clock, Eye, Play, Share2, Save } from 'lucide-react';
import { usePutPresentationContentMutation, useGetPresentationContentUrlQuery } from '@/redux/api/presentations/presentationsApi';
import { useReportsStore } from '@/modules/reports-slide/hooks/useReportsStore';
import MobileLogo from "@/assets/images/homedipo_icon.svg"; 

interface AppHeaderProps{
  setTitle: (title: string) => void; // ✅ Correct function type
  title:string;
}
export function AppHeader({setTitle,title}:AppHeaderProps) {
  const { theme } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const { presentationId, slides, setError } = useReportsStore();
  const [putContent, { isLoading: isSaving }] = usePutPresentationContentMutation();
  // Fetch latest presigned URL and version if we have an id
  const { data: contentMeta } = useGetPresentationContentUrlQuery(presentationId!, { skip: !presentationId });

  const handleBlur = () => setIsEditing(false);
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setIsEditing(false);
    }
  };

  const handleSave = async () => {
    if (!presentationId || !contentMeta?.s3VersionId) return;
    try {
      await putContent({
        id: presentationId,
        s3VersionId: contentMeta.s3VersionId,
        content: {
          schemaVersion: '1.0',
          slides: slides as any[],
        },
      }).unwrap();
    } catch (err: any) {
      setError('Failed to save. Please refresh and try again.');
      console.error('Save failed', err);
    }
  };

  return (
    <div
      className={cn(
        "flex h-12 items-center justify-between border-b bg-background px-4",
        theme === 'dark' ? 'border-border' : 'border-gray-200'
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
            </h1>
          )}
          <p className="text-xs text-muted-foreground">Last edited 2 minutes ago</p>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
            <Star className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={handleSave} disabled={isSaving || !presentationId}>
            <Save className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <Clock className="h-4 w-4" />
        </Button>

        <Button variant="outline" size="sm" className="h-8 px-3 text-xs">
          <Eye className="mr-1 h-3 w-3" />
          Preview
        </Button>
        <Button variant="outline" size="sm" className="h-8 px-3 text-xs">
          <Play className="mr-1 h-3 w-3" />
          Present
        </Button>
        <Button variant="outline" size="sm" className="h-8 px-3 text-xs">
          <Share2 className="mr-1 h-3 w-3" />
          Share
        </Button>
      </div>
    </div>
  );
}
