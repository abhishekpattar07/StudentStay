'use client';

import React, { Suspense } from 'react';
import { UnifiedLoginView } from '@/components/UnifiedLoginView';

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md py-10 text-center text-sm text-[#6B7280]">
          Loading sign in...
        </div>
      }
    >
      <UnifiedLoginView initialRole="student" />
    </Suspense>
  );
}
