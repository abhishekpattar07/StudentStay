'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Settings } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StudentAuthGuard } from '@/components/StudentAuthGuard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } =
    useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <StudentAuthGuard>
      <div className="mx-auto max-w-2xl space-y-6 pb-24 lg:pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#202124]">
              <Bell className="h-6 w-6 text-[#F58220]" />
              Notifications
              {unreadCount > 0 && (
                <span className="rounded-full bg-[#F58220] px-2.5 py-0.5 text-xs font-bold text-white">
                  {unreadCount} new
                </span>
              )}
            </h1>
            <p className="text-sm text-[#6B7280]">
              Updates on owner replies, stay requests, bed availability, and
              saved alerts.
            </p>
          </div>

          <div className="flex gap-2">
            <Link href="/settings">
              <Button type="button" variant="outline" size="sm">
                <Settings className="h-4 w-4" />
                Preferences
              </Button>
            </Link>
            {notifications.length > 0 && (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={markAllNotificationsRead}
              >
                <CheckCheck className="h-4 w-4" />
                Mark All Read
              </Button>
            )}
          </div>
        </div>

        {notifications.length === 0 ? (
          <EmptyState
            title="No notifications yet"
            description="When you send enquiries, request stays, or save searches, updates will appear here."
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => markNotificationRead(n.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  n.read
                    ? 'border-[#F3F4F6] bg-white text-[#6B7280]'
                    : 'border-[#F58220]/35 bg-[#F58220]/5 text-[#202124]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {!n.read && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#F58220]" />
                    )}
                    <span className="font-heading text-sm font-bold text-[#202124]">
                      {n.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-[#6B7280]">
                    {n.createdAt}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed">{n.message}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </StudentAuthGuard>
  );
}
