import React from "react";

type QueryState<TData, TError = unknown> = {
  data?: TData;
  isLoading: boolean;
  isFetching?: boolean;
  isError?: boolean;
  error?: TError;
  refetch?: () => void | Promise<unknown>;
};

type QueryHook<TApi, TArgs, TError> = (arg: TArgs) => QueryState<TApi, TError>;

type Renderer<TApi, TError> =
  | React.ReactNode
  | ((state: QueryState<TApi, TError>) => React.ReactNode);

type ErrorRenderer<TApi, TError> =
  | React.ReactNode
  | ((
      state: QueryState<TApi, TError> & {
        refetch?: () => void | Promise<unknown>;
      },
    ) => React.ReactNode);

type RenderHelpers<TApi, TError> = {
  refetch?: () => void | Promise<unknown>;
  state: QueryState<TApi, TError>;
};

type BaseProps<TApi, TSelected, TArgs, TError> = {
  useQuery: QueryHook<TApi, TArgs, TError>;
  queryArg?: TArgs;

  // Map API response to the shape needed by your component/form
  select?: (api: TApi) => TSelected | undefined;

  // States (all optional)
  loading?: Renderer<TApi, TError>;
  error?: ErrorRenderer<TApi, TError>;
  empty?: Renderer<TApi, TError>;

  // When API returns 404, treat as empty (use fallback or empty renderer)
  notFoundToEmpty?: boolean;
  isNotFound?: (error: TError) => boolean;

  // Control remount when data changes
  remountKey?: (selected: TSelected) => string | number;

  // While refetching, still render current content
  renderWhileFetching?: boolean;
  fetchOverlay?:
    | React.ReactNode
    | ((state: QueryState<TApi, TError>) => React.ReactNode);
};

type FormVariant<TApi, TSelected, TArgs, TError, TFormProps> = BaseProps<
  TApi,
  TSelected,
  TArgs,
  TError
> & {
  mode: "form";
  // Your form must accept { initialData: TSelected } at minimum
  component: React.ComponentType<TFormProps>;
  componentProps?: Omit<TFormProps, "initialData">;

  // What to render the form with when no data (e.g., a blank/new form)
  fallbackWhenEmpty: TSelected;
};

type ViewVariant<TApi, TSelected, TArgs, TError, TViewProps> = BaseProps<
  TApi,
  TSelected,
  TArgs,
  TError
> & {
  mode?: "view";
  // EITHER pass a component that accepts { data: TSelected }, OR use children
  component?: React.ComponentType<TViewProps>;
  componentProps?: Omit<TViewProps, "data">;
  children?: (
    data: TSelected,
    helpers: RenderHelpers<TApi, TError>,
  ) => React.ReactNode;

  // If no data, you can still render via a fallback (otherwise empty UI)
  fallbackWhenEmpty?: TSelected;
};

function renderNode<TApi, TError>(
  node: Renderer<TApi, TError> | ErrorRenderer<TApi, TError> | undefined,
  state: QueryState<TApi, TError>,
) {
  if (!node) return null;
  return typeof node === "function"
    ? (node as (s: QueryState<TApi, TError>) => React.ReactNode)(state)
    : (node as React.ReactNode);
}

function stableStringify(value: unknown) {
  return JSON.stringify(value, (_k, v) => (v === undefined ? null : v));
}

/**
 * Generic data-fetching and rendering orchestrator for query-driven UIs.
 *
 * QueryResource centralizes the common control-flow around:
 * - Executing a query hook (e.g., RTK Query, React Query, custom hooks)
 * - Rendering loading, error, empty, and data states
 * - Selecting and transforming API data before rendering
 * - Rendering either a view component, a form component, or a render-prop child
 * - Handling 404-to-empty behaviors and custom error detection
 * - Keeping content on screen while background refetching and overlaying a spinner
 * - Remounting children when payload changes to reset internal state
 *
 * Behavior summary:
 * - Calls the provided `useQuery(queryArg)` hook and reads { data, isLoading, isError, error, isFetching, refetch }.
 * - While loading: renders `loading`.
 * - On error:
 *   - If `notFoundToEmpty` is enabled, treats 404 (or custom `isNotFound(error)`) as "empty".
 *   - Otherwise, renders `error` (supports a node or a function that receives state + refetch).
 * - On success, selects the payload via `select(data)` if provided; otherwise uses the raw data.
 * - If the selected payload is undefined/null-ish and no `fallbackWhenEmpty` is provided, renders `empty`.
 * - If a payload (or fallback) exists:
 *   - mode="view": renders `component` with { data } or calls `children(payload, { refetch, state })`.
 *   - mode="form": renders `component` with { initialData }.
 * - Uses `remountKey(payload)` to key the content; falls back to a stable stringification of `payload`.
 * - If `renderWhileFetching` is true and `isFetching` is true, keeps rendering current content and overlays `fetchOverlay`.
 *
 * Important notes:
 * - The hook is intentionally passed via props and invoked inside this component. Ensure you pass a proper hook
 *   (e.g., from RTK Query or React Query) that is safe to call as shown.
 * - `loading`, `error`, `empty`, and `fetchOverlay` accept either a ReactNode or a function receiving the full query state.
 * - For error handling, common RTK Query error shapes are detected (status/originalStatus === 404) when `notFoundToEmpty` is enabled.
 *
 * @typeParam TApi - The raw API response type returned by the query hook.
 * @typeParam TSelected - The transformed/selected shape this component will render.
 * @typeParam TArgs - The argument type passed to the query hook (default: void).
 * @typeParam TError - The error type returned by the query hook (default: unknown).
 * @typeParam TFormProps - Props for the form component; must contain `initialData: TSelected` (default enforces that).
 * @typeParam TViewProps - Props for the view component; must contain `data: TSelected` (default enforces that).
 *
 * @param props - Either the View variant or the Form variant.
 *
 * Common props:
 * - useQuery: (args: TArgs) => {
 *     data?: TApi;
 *     isLoading: boolean;
 *     isError: boolean;
 *     error?: TError;
 *     isFetching: boolean;
 *     refetch?: () => void | Promise<unknown>;
 *     // ...any extra fields from your query library
 *   }
 * - queryArg?: TArgs — Argument to pass into the query hook.
 * - select?: (api: TApi) => TSelected — Transforms API response to the shape the UI needs.
 * - loading?: React.ReactNode | ((state) => React.ReactNode) — What to show while loading.
 * - error?: React.ReactNode | ((stateWithRefetch) => React.ReactNode) — What to show on non-404 errors.
 * - empty?: React.ReactNode | ((state) => React.ReactNode) — What to show when there's no payload.
 * - notFoundToEmpty?: boolean — If true, 404s (or `isNotFound(error)` returning true) render the empty state.
 * - isNotFound?: (err: TError) => boolean — Custom predicate to treat an error as "not found".
 * - fallbackWhenEmpty?: TSelected — A fallback payload to render when `select` yields empty/undefined.
 * - remountKey?: (payload: TSelected) => string | number — Custom key for remounting when payload changes.
 * - renderWhileFetching?: boolean — If true, keep rendering content during background refetches.
 * - fetchOverlay?: React.ReactNode | ((state) => React.ReactNode) — Overlay content while `isFetching` is true.
 * - componentProps?: Additional props forwarded to the rendered component (view or form variant).
 *
 * View variant:
 * - mode?: 'view' (default)
 * - component?: React.ComponentType<TViewProps> — Receives `{ data: TSelected }` plus `componentProps`.
 * - children?: (data: TSelected, ctx: { refetch?: () => void | Promise<unknown>; state: unknown }) => React.ReactNode
 *   Render-prop alternative when no `component` is provided.
 *
 * Form variant:
 * - mode: 'form'
 * - component: React.ComponentType<TFormProps> — Receives `{ initialData: TSelected }` plus `componentProps`.
 *
 * @returns A React element that renders the appropriate UI for loading, error, empty, and data states,
 *          and optionally overlays a fetch indicator while background refetching.
 *
 * @example
 * // Basic view usage with RTK Query, rendering a component with selected data
 * import { QueryResource } from './QueryResource';
 * import { useGetUserQuery } from './services/users';
 *
 * type ApiUser = { id: string; firstName: string; lastName: string; email: string };
 * type UserVM = { id: string; name: string };
 *
 * function UserCard(props: { data: UserVM }) {
 *   return <div>{props.data.name}</div>;
 * }
 *
 * export function UserCardContainer({ userId }: { userId: string }) {
 *   return (
 *     <QueryResource<ApiUser, UserVM, string, unknown, never, { data: UserVM }>
 *       useQuery={useGetUserQuery}
 *       queryArg={userId}
 *       select={(u) => ({ id: u.id, name: `${u.firstName} ${u.lastName}` })}
 *       loading={<div>Loading user…</div>}
 *       empty={<div>User not found</div>}
 *       error={(state) => <div>Failed to load. <button onClick={() => state.refetch?.()}>Retry</button></div>}
 *       component={UserCard}
 *     />
 *   );
 * }
 *
 * @example
 * // View usage with a render-prop child instead of a component
 * export function UserInline({ userId }: { userId: string }) {
 *   return (
 *     <QueryResource<ApiUser, string, string>
 *       useQuery={useGetUserQuery}
 *       queryArg={userId}
 *       select={(u) => `${u.firstName} ${u.lastName}`}
 *       loading="Loading…"
 *       empty="No user"
 *     >
 *       {(fullName, { refetch }) => (
 *         <span>
 *           {fullName}{' '}
 *           <button onClick={() => refetch?.()}>Refresh</button>
 *         </span>
 *       )}
 *     </QueryResource>
 *   );
 * }
 *
 * @example
 * // Form mode: render a form component that receives initialData
 * type UserFormProps = { initialData: UserVM; onSubmit: (v: UserVM) => void };
 * function UserForm({ initialData, onSubmit }: UserFormProps) {
 *   // ... render form with initialData
 *   return <form>{initialData.name}</form>;
 * }
 *
 * export function EditUser({ userId }: { userId: string }) {
 *   return (
 *     <QueryResource<ApiUser, UserVM, string, unknown, UserFormProps>
 *       mode="form"
 *       useQuery={useGetUserQuery}
 *       queryArg={userId}
 *       select={(u) => ({ id: u.id, name: `${u.firstName} ${u.lastName}` })}
 *       loading={<div>Loading…</div>}
 *       empty={<div>User not found</div>}
 *       component={UserForm}
 *       componentProps={{ onSubmit: (vm) => {} }}
 *     />
 *   );
 * }
 *
 * @example
 * // Treat 404 as empty using notFoundToEmpty and custom isNotFound
 * import { isFetchBaseQueryError } from '@reduxjs/toolkit/query';
 *
 * <QueryResource
 *   useQuery={useGetUserQuery}
 *   queryArg="123"
 *   notFoundToEmpty
 *   isNotFound={(err) => isFetchBaseQueryError(err) && (err as any)?.status === 404}
 *   empty={<div>No such user</div>}
 *   loading="Loading…"
 * />
 *
 * @example
 * // Keep content visible during background refetch with an overlay spinner
 * <QueryResource
 *   useQuery={useGetUserQuery}
 *   queryArg="123"
 *   renderWhileFetching
 *   fetchOverlay={<div className="spinner" />}
 *   loading="Loading…"
 *   component={UserCard}
 * />
 *
 * @example
 * // Provide a fallback payload and control remount behavior
 * <QueryResource<ApiUser, UserVM, string>
 *   useQuery={useGetUserQuery}
 *   queryArg="123"
 *   select={(u) => (u ? { id: u.id, name: u.firstName } : undefined)}
 *   fallbackWhenEmpty={{ id: 'temp', name: 'Anonymous' }}
 *   remountKey={(payload) => payload.id}
 *   loading="Loading…"
 * >
 *   {(vm) => <div>{vm.name}</div>}
 * </QueryResource>
 */
export function QueryResource<
  TApi,
  TSelected,
  TArgs = void,
  TError = unknown,
  TFormProps extends { initialData: TSelected } = {
    initialData: TSelected;
  },
  TViewProps extends { data: TSelected } = { data: TSelected },
>(
  props:
    | FormVariant<TApi, TSelected, TArgs, TError, TFormProps>
    | ViewVariant<TApi, TSelected, TArgs, TError, TViewProps>,
) {
  const {
    useQuery,
    queryArg,
    select,
    loading,
    error,
    empty,
    remountKey,
    notFoundToEmpty,
    isNotFound,
    renderWhileFetching,
    fetchOverlay,
  } = props as BaseProps<TApi, TSelected, TArgs, TError>;

  // We deliberately call a hook passed via props.
  const state = useQuery(queryArg as TArgs);
  const { data, isLoading, isError, error: err, isFetching, refetch } = state;

  // Loading
  if (isLoading) {
    return <>{renderNode(loading, state)}</>;
  }

  // Error handling with 404-to-empty
  if (isError) {
    const treatAsEmpty =
      notFoundToEmpty &&
      (typeof isNotFound === "function"
        ? isNotFound(err as TError)
        : // Common RTK Query error shapes:
          (err as any)?.status === 404 || (err as any)?.originalStatus === 404);

    if (!treatAsEmpty) {
      if (typeof error === "function") {
        const errorFn = error as (
          state: QueryState<TApi, TError> & {
            refetch?: () => void | Promise<unknown>;
          },
        ) => React.ReactNode;
        return <>{errorFn({ ...state, refetch })}</>;
      }
      return <>{error ?? null}</>;
    }
  }

  // Select the data your component needs
  const selected = data
    ? ((select ? select(data as TApi) : (data as unknown)) as
        | TSelected
        | undefined)
    : undefined;

  const mode = (props as any).mode ?? "view";

  // Decide payload or empty
  let payload: TSelected | undefined;
  if (selected !== undefined) {
    payload = selected;
  } else {
    const fallback = (props as any).fallbackWhenEmpty as TSelected | undefined;
    payload = fallback;
  }

  // If no payload and no fallback, render empty
  if (payload === undefined) {
    return <>{renderNode(empty, state)}</>;
  }

  const key = (remountKey?.(payload) ?? stableStringify(payload)) as
    | string
    | number;

  const content =
    mode === "form"
      ? React.createElement(
          (props as FormVariant<TApi, TSelected, TArgs, TError, TFormProps>)
            .component as React.ComponentType<any>,
          {
            ...((props as any).componentProps ?? {}),
            initialData: payload as TSelected,
          },
        )
      : (props as ViewVariant<TApi, TSelected, TArgs, TError, TViewProps>)
            .component
        ? React.createElement(
            (props as ViewVariant<TApi, TSelected, TArgs, TError, TViewProps>)
              .component as React.ComponentType<any>,
            {
              ...((props as any).componentProps ?? {}),
              data: payload,
            },
          )
        : typeof (props as any).children === "function"
          ? (props as any).children(payload, { refetch, state })
          : null;

  if (!renderWhileFetching || !isFetching) {
    return <div key={key}>{content}</div>;
  }

  // Keep showing content while fetching, optionally overlay a spinner
  return (
    <div key={key} style={{ position: "relative" }}>
      {content}
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        {renderNode(fetchOverlay, state)}
      </div>
    </div>
  );
}
