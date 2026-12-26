import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useParams } from "react-router-dom";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import {
  PageSkeleton,
  type PageSkeletonProps,
  type PageSkeletonVariant,
} from "../components/common/PageSkeletons";
import { ErrorMessage } from "../components/ui/ErrorMessage";

export interface PageLoaderState<TData = unknown> {
  data: TData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<TData | null | void>;
  setData?: (data: TData) => void;
}

export interface WithPageLoaderInjectedProps<TData = unknown> {
  pageData?: TData;
  refetchPage?: () => Promise<TData | null | void>;
  setPageData?: React.Dispatch<React.SetStateAction<TData | null>>;
  pageLoading?: boolean;
  PageSkeletonInline?: React.FC<Partial<PageSkeletonProps>>;
}

export interface WithPageLoaderOptions<P extends object, TData = unknown> {
  /** Skeleton layout variant to display while loading */
  skeleton: PageSkeletonVariant;
  /** Optional real PageHeaderBar titleKey rendered inside skeleton */
  titleKey?: string;
  /** Optional real PageHeaderBar iconName rendered inside skeleton */
  iconName?: string;
  /** Optional real PageHeaderBar breadcrumbLabel rendered inside skeleton */
  breadcrumbLabel?: string;
  /** Wrap skeleton and error states inside DashboardLayout (default: true) */
  withLayout?: boolean;
  /** Number of rows for table/attendance skeletons */
  rows?: number;
  /** Number of columns for table skeletons */
  columns?: number;
  /** Show circular avatar column in table skeletons */
  hasAvatar?: boolean;
  /** Minimum mount/transition duration (ms) for initial skeleton display (default: 220) */
  minLoadingMs?: number;
  /** Show skeleton again if refetch is called after initial load (default: false) */
  showSkeletonOnRefetch?: boolean;
  /** Async data loader run automatically by the HOC on mount and dependency changes */
  fetchData?: (
    props: P,
    routeParams: Record<string, string | undefined>
  ) => Promise<TData>;
  /** Optional custom hook used by the HOC for data loading */
  useLoader?: (
    props: P,
    routeParams: Record<string, string | undefined>
  ) => PageLoaderState<TData>;
  /** Dependency selector for re-running fetchData when props or route params change */
  deps?: (
    props: P,
    routeParams: Record<string, string | undefined>
  ) => ReadonlyArray<unknown>;
  /** Fallback error message when fetchData rejects without message */
  errorFallback?: string;
  /** Override React DevTools displayName */
  displayName?: string;
}

export type WithPageLoaderPublicProps<P extends object, TData = unknown> = Omit<
  P,
  keyof WithPageLoaderInjectedProps<TData>
>;

interface AsyncFetchState<TData> {
  data: TData | null;
  loading: boolean;
  error: string | null;
  loaded: boolean;
  depKey: string;
}

const useNoopLoader = <TData,>(): PageLoaderState<TData> | null => null;

const serializeDeps = (values: ReadonlyArray<unknown>): string => {
  try {
    return JSON.stringify(values);
  } catch {
    return values.map((v) => String(v)).join("|");
  }
};

/**
 * withPageLoader (HOC) — Centralizes page loading skeletons, layout preservation,
 * initial transition timing, async data fetching, and retryable error states for all pages.
 */
export function withPageLoader<P extends object, TData = unknown>(
  WrappedComponent: React.ComponentType<P>,
  options: WithPageLoaderOptions<WithPageLoaderPublicProps<P, TData>, TData>
): React.FC<WithPageLoaderPublicProps<P, TData>> {
  const {
    skeleton,
    titleKey,
    iconName,
    breadcrumbLabel,
    withLayout = true,
    rows,
    columns,
    hasAvatar,
    minLoadingMs = 220,
    showSkeletonOnRefetch = false,
    fetchData,
    useLoader,
    deps,
    errorFallback = "Failed to load page data",
    displayName,
  } = options;

  const useResolvedLoader = useLoader ?? useNoopLoader<TData>;

  const WithPageLoaderComponent: React.FC<WithPageLoaderPublicProps<P, TData>> = (
    props
  ) => {
    const routeParams = useParams<Record<string, string | undefined>>();

    // Optional external hook loader (called unconditionally when configured on this HOC)
    const hookState = useResolvedLoader(props, routeParams);

    const currentDepKey = deps ? serializeDeps(deps(props, routeParams)) : "__static__";

    const [asyncState, setAsyncState] = useState<AsyncFetchState<TData>>(() => ({
      data: null,
      loading: Boolean(fetchData),
      error: null,
      loaded: false,
      depKey: currentDepKey,
    }));

    // Smooth initial route/mount skeleton reveal
    const [minDelayDone, setMinDelayDone] = useState<boolean>(() => minLoadingMs <= 0);

    // Track whether a hook-based loader has finished at least one load
    const [hookLoadedOnce, setHookLoadedOnce] = useState<boolean>(false);

    const requestSeqRef = useRef(0);
    const propsRef = useRef(props);
    const routeParamsRef = useRef(routeParams);

    useEffect(() => {
      propsRef.current = props;
      routeParamsRef.current = routeParams;
    });

    useEffect(() => {
      if (minLoadingMs <= 0) return;
      const timer = window.setTimeout(() => {
        setMinDelayDone(true);
      }, minLoadingMs);
      return () => window.clearTimeout(timer);
    }, []);

    const executeFetch = useCallback(
      async (depKeyAtStart: string, isRefetch = false) => {
        if (!fetchData) return undefined;
        const reqId = ++requestSeqRef.current;

        if (isRefetch) {
          setAsyncState((prev) => ({
            ...prev,
            loading: true,
            error: null,
          }));
        }

        try {
          const result = await fetchData(propsRef.current, routeParamsRef.current);
          if (requestSeqRef.current !== reqId) return undefined;
          setAsyncState({
            data: result,
            loading: false,
            error: null,
            loaded: true,
            depKey: depKeyAtStart,
          });
          return result;
        } catch (err: unknown) {
          if (requestSeqRef.current !== reqId) return undefined;
          const message =
            err instanceof Error && err.message ? err.message : errorFallback;
          setAsyncState((prev) => ({
            data: depKeyAtStart === prev.depKey ? prev.data : null,
            loading: false,
            error: message,
            loaded: depKeyAtStart === prev.depKey ? prev.loaded : false,
            depKey: depKeyAtStart,
          }));
          return undefined;
        }
      },
      []
    );

    useEffect(() => {
      if (!fetchData) return;
      void Promise.resolve().then(() => executeFetch(currentDepKey, false));
    }, [currentDepKey, executeFetch]);

    useEffect(() => {
      if (!useLoader || !hookState) return;
      if (!hookState.loading && !hookState.error && !hookLoadedOnce) {
        const timer = window.setTimeout(() => setHookLoadedOnce(true), 0);
        return () => window.clearTimeout(timer);
      }
      return undefined;
    }, [hookState, hookLoadedOnce]);

    const refetch = useCallback(() => {
      return executeFetch(currentDepKey, true);
    }, [currentDepKey, executeFetch]);

    const setPageDataFromState: React.Dispatch<React.SetStateAction<TData | null>> =
      useCallback((updater) => {
        setAsyncState((prev) => {
          const nextData =
            typeof updater === "function"
              ? (updater as (prevState: TData | null) => TData | null)(prev.data)
              : updater;
          return { ...prev, data: nextData };
        });
      }, []);

    const PageSkeletonInline = useMemo<React.FC<Partial<PageSkeletonProps>>>(
      () =>
        function BoundPageSkeletonInline(overrideProps) {
          return (
            <PageSkeleton
              variant={skeleton}
              rows={rows}
              columns={columns}
              hasAvatar={hasAvatar}
              inline={true}
              {...overrideProps}
            />
          );
        },
      []
    );

    const isDepStale = Boolean(fetchData) && asyncState.depKey !== currentDepKey;
    const activeLoading = hookState
      ? hookState.loading
      : fetchData
      ? asyncState.loading || isDepStale
      : false;
    const activeError = hookState
      ? hookState.error
      : fetchData && !isDepStale
      ? asyncState.error
      : null;
    const activeData = hookState
      ? hookState.data
      : isDepStale
      ? null
      : asyncState.data;
    const activeHasLoaded = hookState
      ? hookLoadedOnce
      : !isDepStale && asyncState.loaded;
    const activeRefetch = hookState ? hookState.refetch : refetch;
    const activeSetData = hookState?.setData
      ? (hookState.setData as React.Dispatch<React.SetStateAction<TData | null>>)
      : setPageDataFromState;

    const shouldBlockForAsync =
      Boolean(fetchData || useLoader) &&
      activeLoading &&
      (showSkeletonOnRefetch || !activeHasLoaded);

    const shouldShowSkeleton = !minDelayDone || shouldBlockForAsync;

    if (shouldShowSkeleton) {
      const skeletonNode = (
        <PageSkeleton
          variant={skeleton}
          titleKey={titleKey}
          iconName={iconName}
          breadcrumbLabel={breadcrumbLabel}
          rows={rows}
          columns={columns}
          hasAvatar={hasAvatar}
        />
      );

      return withLayout ? (
        <DashboardLayout>{skeletonNode}</DashboardLayout>
      ) : (
        skeletonNode
      );
    }

    if (activeError && !activeHasLoaded) {
      const errorNode = (
        <div className="p-6">
          <ErrorMessage
            message={activeError || errorFallback}
            onRetry={() => {
              void activeRefetch();
            }}
          />
        </div>
      );

      return withLayout ? (
        <DashboardLayout>{errorNode}</DashboardLayout>
      ) : (
        errorNode
      );
    }

    const injectedProps = {
      ...props,
      pageData: (activeData ?? undefined) as TData | undefined,
      refetchPage: activeRefetch,
      setPageData: activeSetData,
      pageLoading: activeLoading,
      PageSkeletonInline,
    } as P;

    return <WrappedComponent {...injectedProps} />;
  };

  const wrappedName =
    displayName ||
    WrappedComponent.displayName ||
    WrappedComponent.name ||
    "Component";
  WithPageLoaderComponent.displayName = `withPageLoader(${wrappedName})`;

  return WithPageLoaderComponent;
}

export const withPageSkeleton = withPageLoader;
