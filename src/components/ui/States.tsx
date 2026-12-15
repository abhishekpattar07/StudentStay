import React from 'react';
import { AlertCircle, Inbox } from 'lucide-react';

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-2xl border border-[#F3F4F6] bg-white p-4 shadow-xs"
        >
          <div className="h-40 w-full rounded-xl bg-[#F3F4F6]" />
          <div className="mt-4 h-4 w-2/3 rounded bg-[#F3F4F6]" />
          <div className="mt-2 h-3 w-1/2 rounded bg-[#F3F4F6]" />
          <div className="mt-4 h-8 w-full rounded-xl bg-[#F3F4F6]" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#F3F4F6] bg-white px-6 py-12 text-center shadow-xs">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F4F6] text-[#F58220]">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-heading text-base font-bold text-[#202124]">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-[#6B7280]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
      <div className="flex-1">
        <div className="font-semibold">Something went wrong</div>
        <div className="mt-0.5 text-xs">{message}</div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 text-xs font-semibold text-rose-700 underline"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
