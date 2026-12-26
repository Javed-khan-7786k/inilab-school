import React, { Suspense, lazy } from "react";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import {
  PageSkeleton,
  type PageSkeletonVariant,
} from "../components/common/PageSkeletons";

export interface LazySkeletonOptions {
  skeleton: PageSkeletonVariant;
  titleKey?: string;
  iconName?: string;
  breadcrumbLabel?: string;
  withLayout?: boolean;
  rows?: number;
  columns?: number;
  hasAvatar?: boolean;
}

/**
 * lazyWithSkeleton (Route HOC) — Code-splits a page module with React.lazy
 * and renders its matching layout-aware PageSkeleton inside Suspense while loading.
 */
export function lazyWithSkeleton<
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  TModule extends Record<string, any>,
  K extends keyof TModule,
  TProps extends object = React.ComponentProps<TModule[K]>
>(
  loader: () => Promise<TModule>,
  exportName: K,
  options: LazySkeletonOptions
): React.FC<TProps> {
  const LazyComponent = lazy(async () => {
    const mod = await loader();
    return {
      default: mod[exportName] as React.ComponentType<TProps>,
    };
  });

  const {
    skeleton,
    titleKey,
    iconName,
    breadcrumbLabel,
    withLayout = true,
    rows,
    columns,
    hasAvatar,
  } = options;

  const RouteWithSkeleton: React.FC<TProps> = (props) => {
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

    const fallback = withLayout ? (
      <DashboardLayout>{skeletonNode}</DashboardLayout>
    ) : (
      skeletonNode
    );

    return (
      <Suspense fallback={fallback}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };

  RouteWithSkeleton.displayName = `lazyWithSkeleton(${String(exportName)})`;
  return RouteWithSkeleton;
}
