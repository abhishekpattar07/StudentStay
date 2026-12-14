import React from 'react';
import { AlertCircle, Inbox } from 'lucide-react';

export function LoadingSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-3xl border border-[#EDE4DA] bg-white p-4"
        >
          <div className="h-40 w-full rounded-2xl bg-[#FCEBDD]/60" />
          <div className="mt-4 h-4 w-2/3 rounded bg-[#EDE4DA]" />
          <div className="mt-2 h-3 w-1/2 rounded bg-[#EDE4DA]" />
          <div className="mt-4 h-8 w-full rounded-xl bg-[#FCEBDD]/50" />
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
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#EDE4DA] bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCEBDD] text-[#F58220]">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-4 font-heading text-base font-bold text-[#202124]">
        {title}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-[#727272]">{description}</p>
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
