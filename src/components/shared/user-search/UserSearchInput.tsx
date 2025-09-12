import { Search, User as UserIcon, Loader2, X } from "lucide-react";
import { EnhancedInput } from "@/components/shared/EnhancedInput";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useUserSearchEngine } from "@/lib/user-search/useUserSearchEngine";
import type { SearchSource } from "@/lib/user-search/types";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface UserSearchInputProps {
  engine: ReturnType<typeof useUserSearchEngine>;
  className?: string;
  showSourceTabs?: boolean;
}

export function UserSearchInput({
  engine,
  className,
  showSourceTabs = false,
}: UserSearchInputProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {showSourceTabs && (
        <Tabs
          value={engine.state.source}
          onValueChange={(v) => engine.setSource(v as SearchSource)}
        >
          <TabsList className="w-fit">
            <TabsTrigger value="directory">Directory</TabsTrigger>
            <TabsTrigger value="network">My Network</TabsTrigger>
          </TabsList>
        </Tabs>
      )}
      <EnhancedInput
        placeholder="Search for Member"
        value={engine.state.query.name}
        onChange={(e) => engine.setQuery(e.target.value)}
        leftElement={<UserIcon className="h-5 w-5" />}
        showLeftSeparator
        rightElement={
          <div className="flex items-center gap-2">
            {engine.isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {engine.state.query.name && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => engine.clearQuery()}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
            <Search className="h-5 w-5" />
          </div>
        }
        containerClassName="h-12"
      />
    </div>
  );
}
