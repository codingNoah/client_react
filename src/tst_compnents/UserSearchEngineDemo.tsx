import { useUserSearchEngine } from "@/lib/user-search/useUserSearchEngine";
import { Button } from "@/components/ui/button";
import { UserSearchInput } from "@/components/shared/user-search/UserSearchInput";
import { SelectedUsersChips } from "@/components/shared/user-search/SelectedUsersChips";
import { UserSearchResults } from "@/components/shared/user-search/UserSearchResults";
import { Separator } from "@/components/ui/separator";

export default function UserSearchEngineDemo() {
  const eng = useUserSearchEngine({
    defaultSource: "directory",
    debounceMs: 300,
  });

  return (
    <div className="space-y-5 p-4">
      <h2 className="text-xl font-semibold">User Search Engine Demo</h2>

      {/* Unified search input + source tabs */}
      <UserSearchInput engine={eng} />

      {/* Selected chips */}
      <SelectedUsersChips engine={eng} />

      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        <span>Status: {eng.state.status}</span>
        {eng.isLoading && <span>(loading)</span>}
        {eng.state.error && (
          <span className="text-destructive"> – {eng.state.error}</span>
        )}
        <div className="ml-auto flex gap-2">
          <Button variant="outline" size="sm" onClick={() => eng.reset()}>
            Reset
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={
              !(
                eng.state.debouncedQuery.name ||
                eng.state.debouncedQuery.expertise ||
                eng.state.debouncedQuery.location
              )
            }
            onClick={() => eng.reload()}
          >
            Reload
          </Button>
        </div>
      </div>

      <Separator />

      {/* Result list (flat) */}
      <UserSearchResults engine={eng} contact heightClassName="h-[420px]" />
    </div>
  );
}
