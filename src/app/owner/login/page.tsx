'use client';

import React, { Suspense } from 'react';
import { UnifiedLoginView } from '@/components/UnifiedLoginView';

export default function OwnerLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md py-10 text-center text-sm text-[#6B7280]">
          Loading owner sign in...
        </div>
      }
    >
      <UnifiedLoginView initialRole="owner" />
    </Suspense>
  );
}
