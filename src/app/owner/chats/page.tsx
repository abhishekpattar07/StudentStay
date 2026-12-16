'use client';

import React, { Suspense } from 'react';
import { ChatWorkspace } from '@/components/ChatWorkspace';

export default function OwnerChatsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm text-[#6B7280]">
          Loading student messages...
        </div>
      }
    >
      <ChatWorkspace role="owner" />
    </Suspense>
  );
}
