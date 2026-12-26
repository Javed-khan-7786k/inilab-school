import React from "react";

export interface SkeletonProps {
  className?: string;
  rounded?: "none" | "sm" | "md" | "lg" | "full";
  style?: React.CSSProperties;
}

const ROUNDED_MAP: Record<NonNullable<SkeletonProps["rounded"]>, string> = {
  none: "rounded-none",
  sm: "rounded-[3px]",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

/** Base shimmer placeholder block */
export const Skeleton: React.FC<SkeletonProps> = ({
  className = "h-4 w-full",
  rounded = "sm",
  style,
}) => {
  return (
    <div
      aria-hidden="true"
      style={style}
      className={`skeleton-shimmer ${ROUNDED_MAP[rounded]} ${className}`.trim()}
    />
  );
};

export interface SkeletonCircleProps {
  sizeClass?: string;
  className?: string;
}

/** Circular shimmer placeholder for avatars and icon badges */
export const SkeletonCircle: React.FC<SkeletonCircleProps> = ({
  sizeClass = "w-10 h-10",
  className = "",
}) => {
  return <Skeleton rounded="full" className={`${sizeClass} shrink-0 ${className}`.trim()} />;
};

export interface SkeletonTextProps {
  lines?: number;
  widths?: string[];
  gapClass?: string;
  lineHeightClass?: string;
  className?: string;
}

const DEFAULT_LINE_WIDTHS = ["w-full", "w-5/6", "w-4/6", "w-3/4", "w-2/3"];

/** Multi-line text skeleton with staggered widths */
export const SkeletonText: React.FC<SkeletonTextProps> = ({
  lines = 3,
  widths = DEFAULT_LINE_WIDTHS,
  gapClass = "space-y-2",
  lineHeightClass = "h-3.5",
  className = "",
}) => {
  return (
    <div className={`${gapClass} ${className}`.trim()} aria-hidden="true">
      {Array.from({ length: lines }).map((_, idx) => (
        <Skeleton
          key={idx}
          className={`${lineHeightClass} ${widths[idx % widths.length]}`}
        />
      ))}
    </div>
  );
};

export interface SkeletonButtonProps {
  className?: string;
}

/** Button-shaped shimmer placeholder */
export const SkeletonButton: React.FC<SkeletonButtonProps> = ({
  className = "h-8 w-24",
}) => {
  return <Skeleton rounded="sm" className={className} />;
};

export interface SkeletonInputProps {
  className?: string;
}

/** Form input shimmer placeholder */
export const SkeletonInput: React.FC<SkeletonInputProps> = ({
  className = "h-9 w-full",
}) => {
  return <Skeleton rounded="sm" className={className} />;
};
