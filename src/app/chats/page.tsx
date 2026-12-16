'use client';

import React, { Suspense } from 'react';
import { StudentAuthGuard } from '@/components/StudentAuthGuard';
import { ChatWorkspace } from '@/components/ChatWorkspace';

export default function StudentChatsPage() {
  return (
    <StudentAuthGuard>
      <Suspense
        fallback={
          <div className="p-8 text-center text-sm text-[#6B7280]">
            Loading conversations...
          </div>
        }
      >
        <ChatWorkspace role="student" />
      </Suspense>
    </StudentAuthGuard>
  );
}
