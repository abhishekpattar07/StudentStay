'use client';

import React from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

export default function NotificationsPage() {
  const { notifications, markAllNotificationsRead } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-24 lg:pb-10">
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
          <p className="text-sm text-[#727272]">
            Updates on owner replies, stay requests, bed availability, and saved
            alerts.
          </p>
        </div>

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

      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="When owners reply to your enquiries or update availability, alerts will appear here."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 transition ${
                n.read
                  ? 'border-[#EDE4DA] bg-white text-[#727272]'
                  : 'border-[#F58220]/40 bg-[#FCEBDD]/55 text-[#202124]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {!n.read && (
                    <span className="h-2 w-2 rounded-full bg-[#F58220]" />
                  )}
                  <span className="font-heading text-sm font-bold text-[#202124]">
                    {n.title}
                  </span>
                </div>
                <span className="text-[11px] text-[#727272]">{n.createdAt}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
