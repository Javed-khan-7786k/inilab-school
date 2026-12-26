import React from "react";
import {
  Skeleton,
  SkeletonButton,
  SkeletonCircle,
  SkeletonInput,
  SkeletonText,
} from "../ui/Skeleton";
import { PageHeaderBar } from "./PageHeaderBar";

export type PageSkeletonVariant =
  | "dashboard"
  | "table"
  | "form"
  | "detail"
  | "attendance"
  | "message"
  | "media"
  | "settings"
  | "auth"
  | "module";

export interface PageSkeletonProps {
  variant?: PageSkeletonVariant;
  titleKey?: string;
  iconName?: string;
  breadcrumbLabel?: string;
  rows?: number;
  columns?: number;
  hasAvatar?: boolean;
  /** When true, renders only the inner content skeleton (e.g. inside an already-rendered page card/tab) */
  inline?: boolean;
  className?: string;
}

const HeaderPlaceholder: React.FC<{
  titleKey?: string;
  iconName?: string;
  breadcrumbLabel?: string;
}> = ({ titleKey, iconName, breadcrumbLabel }) => {
  if (titleKey && iconName) {
    return (
      <PageHeaderBar
        titleKey={titleKey}
        iconName={iconName}
        breadcrumbLabel={breadcrumbLabel}
      />
    );
  }

  return (
    <div className="bg-[#222d32] px-4 py-2.5 rounded-t-[4px] flex items-center justify-between">
      <div className="flex items-center gap-2.5">
        <Skeleton className="w-4 h-4 bg-slate-600!" />
        <Skeleton className="h-4 w-36 bg-slate-600!" />
      </div>
      <div className="hidden sm:flex items-center gap-2">
        <Skeleton className="h-3 w-20 bg-slate-600!" />
        <Skeleton className="h-3 w-24 bg-slate-600!" />
      </div>
    </div>
  );
};

/** Reusable table rows skeleton for inline tab/filter loading as well as full TablePageSkeleton */
export const TableContentSkeleton: React.FC<{
  rows?: number;
  columns?: number;
  hasAvatar?: boolean;
  showToolbar?: boolean;
}> = ({ rows = 8, columns = 6, hasAvatar = true, showToolbar = true }) => {
  const colWidths = ["w-8", "w-28", "w-24", "w-36", "w-20", "w-24", "w-16", "w-20"];

  return (
    <div className="border border-[#e7eaec] dark:border-slate-700 rounded-[3px] overflow-hidden bg-white dark:bg-slate-800">
      {showToolbar && (
        <>
          <div className="bg-[#f5f5f5] dark:bg-slate-900/60 border-b border-[#e7eaec] dark:border-slate-700 px-4 py-2">
            <Skeleton className="h-6 w-28" />
          </div>
          <div className="bg-white dark:bg-slate-800 border-b border-[#e7eaec] dark:border-slate-700 px-3 py-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <SkeletonButton className="h-6 w-12" />
              <SkeletonButton className="h-6 w-12" />
              <SkeletonButton className="h-6 w-12" />
              <SkeletonButton className="h-6 w-12" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-12" />
              <SkeletonInput className="h-7 w-36 sm:w-44" />
            </div>
          </div>
        </>
      )}

      <div className="overflow-x-auto w-full">
        <table className="w-full border-collapse">
          <thead className="bg-white dark:bg-slate-800 border-b-2 border-[#e7eaec] dark:border-slate-700">
            <tr>
              {Array.from({ length: columns }).map((_, cIdx) => (
                <th key={cIdx} className="px-3 py-2.5 text-left">
                  <Skeleton className={`h-3.5 ${colWidths[cIdx % colWidths.length]}`} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e7eaec] dark:divide-slate-700">
            {Array.from({ length: rows }).map((_, rIdx) => (
              <tr
                key={rIdx}
                className={rIdx % 2 === 0 ? "bg-white dark:bg-slate-800" : "bg-[#f8f9fa] dark:bg-slate-800/60"}
              >
                {Array.from({ length: columns }).map((__, cIdx) => (
                  <td key={cIdx} className="px-3 py-2.5 whitespace-nowrap">
                    {hasAvatar && cIdx === 1 ? (
                      <div className="flex items-center gap-2.5">
                        <SkeletonCircle sizeClass="w-9 h-9" />
                        <Skeleton className="h-3.5 w-24" />
                      </div>
                    ) : cIdx === columns - 1 ? (
                      <div className="flex items-center gap-1.5">
                        <SkeletonButton className="h-7 w-7" />
                        <SkeletonButton className="h-7 w-7" />
                        <SkeletonButton className="h-7 w-7" />
                      </div>
                    ) : (
                      <Skeleton
                        className={`h-3.5 ${colWidths[(cIdx + rIdx) % colWidths.length]}`}
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-3 py-2.5 border-t border-[#e7eaec] dark:border-slate-700 bg-white dark:bg-slate-800 flex flex-col sm:flex-row justify-between items-center gap-3">
        <Skeleton className="h-3.5 w-44" />
        <div className="flex gap-1.5">
          <SkeletonButton className="h-7 w-20" />
          <SkeletonButton className="h-7 w-16" />
        </div>
      </div>
    </div>
  );
};

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-4 w-full">
    {/* DashboardHeaderBar placeholder */}
    <div className="bg-white dark:bg-slate-800 rounded-[4px] border border-[#e7eaec] dark:border-slate-700 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
      <div className="space-y-1.5 min-w-0 max-w-full">
        <Skeleton className="h-5 w-48 max-w-full" />
        <Skeleton className="h-3 w-64 max-w-full" />
      </div>
      <div className="flex flex-wrap gap-2">
        <SkeletonButton className="h-8 w-28" />
        <SkeletonButton className="h-8 w-28" />
      </div>
    </div>

    {/* 4 InfoBox KPI Cards */}
    <div className="grid grid-cols-1 xsm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 w-full">
      {[
        "border-l-4 border-l-[#f08358]",
        "border-l-4 border-l-[#3fbfa6]",
        "border-l-4 border-l-[#f24b83]",
        "border-l-4 border-l-[#8e76da]",
      ].map((accent, idx) => (
        <div
          key={idx}
          className={`bg-white dark:bg-slate-800 rounded-[4px] border border-[#e7eaec] dark:border-slate-700 shadow-xs p-4 flex items-center justify-between ${accent}`}
        >
          <div className="space-y-2">
            <Skeleton className="h-7 w-14" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <SkeletonCircle sizeClass="w-12 h-12" />
        </div>
      ))}
    </div>

    {/* ProfileCard + NoticeTable Row */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 w-full">
      <div className="lg:col-span-1 bg-white dark:bg-slate-800 rounded-[4px] border border-[#e7eaec] dark:border-slate-700 shadow-xs overflow-hidden">
        <div className="p-6 flex flex-col items-center border-b border-[#e7eaec] dark:border-slate-700">
          <SkeletonCircle sizeClass="w-20 h-20 mb-3" />
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-3 w-20" />
        </div>
        <div className="p-4 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex justify-between items-center py-1 border-b border-[#f1f3f5] dark:border-slate-700 last:border-0">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-28" />
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-[4px] border border-[#e7eaec] dark:border-slate-700 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-[#e7eaec] dark:border-slate-700 flex items-center justify-between">
          <Skeleton className="h-4 w-32" />
          <SkeletonButton className="h-7 w-20" />
        </div>
        <div className="divide-y divide-[#e7eaec] dark:divide-slate-700">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-4 py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1">
                <Skeleton className="h-6 w-14 rounded-sm" />
                <Skeleton className="h-3.5 w-3/4" />
              </div>
              <Skeleton className="h-3 w-20 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Calendar Skeleton */}
    <div className="bg-white dark:bg-slate-800 rounded-[4px] border border-[#e7eaec] dark:border-slate-700 shadow-xs p-4">
      <div className="flex items-center justify-between mb-4">
        <Skeleton className="h-5 w-36" />
        <div className="flex gap-2">
          <SkeletonButton className="h-7 w-8" />
          <SkeletonButton className="h-7 w-8" />
        </div>
      </div>
      <div className="grid grid-cols-7 gap-2 mb-2">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="h-6 w-full" />
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: 35 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    </div>
  </div>
);

export const TablePageSkeleton: React.FC<PageSkeletonProps> = ({
  titleKey,
  iconName,
  breadcrumbLabel,
  rows = 8,
  columns = 6,
  hasAvatar = true,
  inline = false,
}) => {
  if (inline) {
    return (
      <TableContentSkeleton
        rows={rows}
        columns={columns}
        hasAvatar={hasAvatar}
        showToolbar={false}
      />
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-[4px] shadow-[0_1px_1px_rgba(0,0,0,.1)] border border-[#e7eaec] dark:border-slate-700 overflow-hidden">
      <HeaderPlaceholder
        titleKey={titleKey}
        iconName={iconName}
        breadcrumbLabel={breadcrumbLabel}
      />
      <div className="p-[15px]">
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 mb-4">
          <SkeletonButton className="h-8 w-36" />
          <SkeletonInput className="h-8 w-full sm:w-44" />
        </div>
        <TableContentSkeleton
          rows={rows}
          columns={columns}
          hasAvatar={hasAvatar}
        />
      </div>
    </div>
  );
};

export const FormFieldsSkeleton: React.FC<{ fields?: number }> = ({ fields = 6 }) => (
  <div className="p-6 space-y-6">
    {Array.from({ length: fields }).map((_, idx) => (
      <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <Skeleton className="h-4 w-32 sm:w-1/4" />
        <div className="sm:w-3/4">
          <SkeletonInput className={idx === fields - 1 ? "h-20 w-full" : "h-9 w-full"} />
        </div>
      </div>
    ))}
    <div className="flex items-center gap-3 pt-4 border-t border-[#e7eaec] dark:border-slate-700 sm:pl-[25%]">
      <SkeletonButton className="h-9 w-28" />
      <SkeletonButton className="h-9 w-24" />
    </div>
  </div>
);

export const FormPageSkeleton: React.FC<PageSkeletonProps> = ({
  titleKey,
  iconName,
  breadcrumbLabel,
  inline = false,
}) => {
  if (inline) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-[3px] border border-[#e1e1e1] dark:border-slate-700 shadow-sm max-w-4xl mx-auto overflow-hidden">
        <FormFieldsSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <HeaderPlaceholder
        titleKey={titleKey}
        iconName={iconName}
        breadcrumbLabel={breadcrumbLabel}
      />
      <div className="p-2 sm:p-5">
        <div className="bg-white dark:bg-slate-800 rounded-[3px] border border-[#e1e1e1] dark:border-slate-700 shadow-sm max-w-4xl mx-auto overflow-hidden">
          <div className="bg-[#fcfcfc] dark:bg-slate-900/50 border-b border-[#e1e1e1] dark:border-slate-700 px-6 py-4">
            <Skeleton className="h-5 w-44" />
          </div>
          <FormFieldsSkeleton />
        </div>
      </div>
    </div>
  );
};

export const DetailViewSkeleton: React.FC = () => (
  <div className="space-y-5">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
      <Skeleton className="h-7 w-40" />
      <div className="flex flex-wrap gap-2">
        <SkeletonButton className="h-8 w-20" />
        <SkeletonButton className="h-8 w-28" />
        <SkeletonButton className="h-8 w-32" />
      </div>
    </div>

    <div className="flex flex-col lg:flex-row gap-4">
      {/* Left Profile Card */}
      <div className="lg:w-1/4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-[#e7eaec] dark:border-slate-700 p-6 flex flex-col items-center">
        <SkeletonCircle sizeClass="w-24 h-24 mb-4" />
        <Skeleton className="h-5 w-36 mb-2" />
        <Skeleton className="h-3.5 w-24 mb-6" />
        <div className="w-full space-y-3 border-t border-[#e7eaec] dark:border-slate-700 pt-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="flex justify-between items-center py-1">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-24" />
            </div>
          ))}
        </div>
      </div>

      {/* Right Tabs & Grid */}
      <div className="lg:w-3/4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-[#e7eaec] dark:border-slate-700 overflow-hidden">
        <div className="flex gap-4 px-5 py-3 border-b border-[#e7eaec] dark:border-slate-700 bg-[#f9fafb] dark:bg-slate-900/50">
          <SkeletonButton className="h-7 w-24" />
          <SkeletonButton className="h-7 w-24" />
          <SkeletonButton className="h-7 w-24" />
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 rounded border border-[#f1f3f5] dark:border-slate-700">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3.5 w-36" />
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export const AttendancePageSkeleton: React.FC<PageSkeletonProps> = ({
  titleKey,
  iconName,
  breadcrumbLabel,
  rows = 8,
  inline = false,
}) => {
  if (inline) {
    return <TableContentSkeleton rows={rows} columns={5} hasAvatar={true} />;
  }

  return (
    <div className="space-y-4">
      <HeaderPlaceholder
        titleKey={titleKey}
        iconName={iconName}
        breadcrumbLabel={breadcrumbLabel}
      />
      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-[#e7eaec] dark:border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <SkeletonInput className="h-9 w-44" />
          <SkeletonInput className="h-9 w-36" />
          <SkeletonButton className="h-8 w-24" />
          <SkeletonButton className="h-8 w-24" />
        </div>
        <SkeletonButton className="h-9 w-40" />
      </div>
      <TableContentSkeleton rows={rows} columns={5} hasAvatar={true} />
    </div>
  );
};

export const MessagePageSkeleton: React.FC = () => (
  <div className="flex flex-col lg:flex-row gap-4 max-w-7xl mx-auto">
    <div className="w-full lg:w-64 shrink-0 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-[#e7eaec] dark:border-slate-700 p-4 space-y-3">
      <SkeletonButton className="h-10 w-full" />
      <div className="space-y-2 pt-2">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} className="h-9 w-full rounded" />
        ))}
      </div>
    </div>
    <div className="flex-1 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-[#e7eaec] dark:border-slate-700 overflow-hidden">
      <div className="bg-sidebar px-6 py-4">
        <Skeleton className="h-5 w-36 bg-slate-600!" />
      </div>
      <div className="p-4">
        <TableContentSkeleton rows={6} columns={5} hasAvatar={false} />
      </div>
    </div>
  </div>
);

export const MediaPageSkeleton: React.FC<PageSkeletonProps> = ({
  titleKey,
  iconName,
  breadcrumbLabel,
}) => (
  <div className="bg-white dark:bg-slate-800 rounded-[4px] shadow-[0_1px_1px_rgba(0,0,0,.1)] border border-[#e7eaec] dark:border-slate-700 overflow-hidden">
    <HeaderPlaceholder
      titleKey={titleKey}
      iconName={iconName}
      breadcrumbLabel={breadcrumbLabel}
    />
    <div className="p-[15px] space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Skeleton className="md:col-span-3 h-36 w-full rounded-lg" />
        <div className="border border-[#e7eaec] dark:border-slate-700 rounded-lg p-4 space-y-3">
          <SkeletonInput className="h-9 w-full" />
          <SkeletonButton className="h-9 w-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="border border-[#e7eaec] dark:border-slate-700 rounded-[4px] overflow-hidden">
            <Skeleton className="h-28 w-full rounded-none" />
            <div className="p-3 space-y-1.5 flex flex-col items-center">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-2.5 w-14" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const SettingsPageSkeleton: React.FC<PageSkeletonProps> = ({
  titleKey,
  iconName,
  breadcrumbLabel,
  inline = false,
}) => (
  <div className="space-y-4">
    {!inline && (
      <HeaderPlaceholder
        titleKey={titleKey}
        iconName={iconName}
        breadcrumbLabel={breadcrumbLabel}
      />
    )}
    <div className="bg-white dark:bg-slate-800 p-6 rounded shadow-sm border border-[#e7eaec] dark:border-slate-700 space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-[#e7eaec] dark:border-slate-700 pb-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <SkeletonButton key={idx} className="h-8 w-28" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <Skeleton className="h-3.5 w-28" />
            <SkeletonInput className="h-9 w-full" />
          </div>
        ))}
      </div>
      <div className="flex justify-end pt-2">
        <SkeletonButton className="h-9 w-36" />
      </div>
    </div>
  </div>
);

export const AuthPageSkeleton: React.FC = () => (
  <div className="min-h-screen bg-bodyBg flex items-center justify-center p-4 sm:p-6 md:p-8">
    <div className="w-full max-w-[933px] bg-white rounded-lg shadow-xl overflow-hidden my-8 md:my-12 flex flex-col md:flex-row">
      <div className="w-full md:w-[450px] lg:w-[482px] shrink-0 p-6 sm:p-8 lg:p-10 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-44" />
        </div>
        <div className="space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <SkeletonInput className="h-11 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <SkeletonInput className="h-11 w-full" />
          </div>
          <div className="flex justify-between items-center">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-28" />
          </div>
          <SkeletonButton className="h-12 w-full" />
        </div>
        <div className="border-t border-gray-100 pt-6 space-y-3">
          <Skeleton className="h-4 w-56" />
          <div className="flex flex-wrap gap-2.5">
            {Array.from({ length: 7 }).map((_, idx) => (
              <SkeletonButton key={idx} className="h-9 w-20" />
            ))}
          </div>
        </div>
      </div>
      <div className="hidden md:block relative flex-auto min-h-[600px] bg-slate-200/70">
        <Skeleton className="w-full h-full rounded-none" />
      </div>
    </div>
  </div>
);

export const ModulePageSkeleton: React.FC<PageSkeletonProps> = ({
  titleKey,
  iconName,
  breadcrumbLabel,
}) => (
  <div className="bg-white dark:bg-slate-800 rounded-[4px] shadow-[0_1px_1px_rgba(0,0,0,.1)] border border-[#e7eaec] dark:border-slate-700 overflow-hidden">
    <HeaderPlaceholder
      titleKey={titleKey}
      iconName={iconName}
      breadcrumbLabel={breadcrumbLabel}
    />
    <div className="p-6 md:p-10 bg-bodyBg min-h-[calc(100vh-220px)] flex items-center justify-center">
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-[#e1e1e1] dark:border-slate-700 shadow-md max-w-2xl w-full p-8 flex flex-col items-center space-y-5">
        <SkeletonCircle sizeClass="w-20 h-20" />
        <Skeleton className="h-6 w-36 rounded-full" />
        <Skeleton className="h-7 w-64" />
        <SkeletonText lines={2} className="w-full max-w-md" />
        <div className="flex gap-3 pt-4">
          <SkeletonButton className="h-9 w-36" />
          <SkeletonButton className="h-9 w-28" />
        </div>
      </div>
    </div>
  </div>
);

/**
 * PageSkeleton — Unified layout-matched skeleton dispatcher used by page HOCs and Suspense boundaries.
 */
export const PageSkeleton: React.FC<PageSkeletonProps> = (props) => {
  const { variant = "table", className = "" } = props;

  const renderVariant = () => {
    switch (variant) {
      case "dashboard":
        return <DashboardSkeleton />;
      case "table":
        return <TablePageSkeleton {...props} />;
      case "form":
        return <FormPageSkeleton {...props} />;
      case "detail":
        return <DetailViewSkeleton />;
      case "attendance":
        return <AttendancePageSkeleton {...props} />;
      case "message":
        return <MessagePageSkeleton />;
      case "media":
        return <MediaPageSkeleton {...props} />;
      case "settings":
        return <SettingsPageSkeleton {...props} />;
      case "auth":
        return <AuthPageSkeleton />;
      case "module":
      default:
        return <ModulePageSkeleton {...props} />;
    }
  };

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading page content"
      data-testid="page-skeleton"
      data-skeleton-variant={variant}
      className={className.trim() || undefined}
    >
      {renderVariant()}
      <span className="sr-only">Loading...</span>
    </div>
  );
};
