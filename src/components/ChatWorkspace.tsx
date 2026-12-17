'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  MessageCircle,
  Plus,
  Send,
  User,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { isPubliclyVisibleProperty } from '@/lib/intelligence';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';

const STUDENT_QUICK_REPLIES = [
  'Hi, is a bed available right now?',
  'Can I visit the property tomorrow?',
  'Are meals and Wi-Fi included in rent?',
];

const OWNER_QUICK_REPLIES = [
  'Hi! Yes, beds are currently available.',
  'You are welcome to visit between 10 AM and 7 PM.',
  'Please share your preferred room sharing and move-in date.',
];

function formatMessageTime(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  return dt.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function ChatWorkspace({ role }: { role: 'student' | 'owner' }) {
  const searchParams = useSearchParams();
  const threadParam = searchParams.get('thread');
  const propertyParam = searchParams.get('property');

  const {
    properties,
    chatThreads,
    chatMessages,
    startOrGetChatThread,
    sendChatMessage,
    markChatThreadRead,
    subscribeToThreadMessages,
  } = useApp();
  const { user, guestRole } = useAuth();

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(
    threadParam
  );
  const [mobileShowThread, setMobileShowThread] = useState<boolean>(
    Boolean(threadParam || propertyParam)
  );
  const [draftText, setDraftText] = useState('');
  const [sending, setSending] = useState(false);
  const [newChatPropId, setNewChatPropId] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);

  const startedForParamRef = useRef<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const visibleProperties = useMemo(
    () => properties.filter(isPubliclyVisibleProperty),
    [properties]
  );

  // Scope visible threads cleanly per portal
  const scopedThreads = useMemo(() => {
    if (role === 'owner') {
      if (user && guestRole !== 'owner') {
        const ownedPropIds = new Set(
          properties.filter((p) => p.ownerId === user.uid).map((p) => p.id)
        );
        return chatThreads.filter(
          (t) => t.ownerId === user.uid || ownedPropIds.has(t.propertyId)
        );
      }
      return chatThreads;
    }

    if (user) {
      return chatThreads.filter(
        (t) => t.studentId === user.uid || t.studentId === 'guest-student'
      );
    }
    return chatThreads;
  }, [chatThreads, properties, role, user, guestRole]);

  // Auto-open or create thread when navigated from /property/[id] with ?property=
  useEffect(() => {
    if (role !== 'student' || !propertyParam) return;
    if (startedForParamRef.current === propertyParam) return;
    startedForParamRef.current = propertyParam;

    let cancelled = false;
    void (async () => {
      const thread = await startOrGetChatThread(propertyParam);
      if (!cancelled && thread) {
        setSelectedThreadId(thread.id);
        setMobileShowThread(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [propertyParam, role, startOrGetChatThread]);

  const activeThread = useMemo(() => {
    if (selectedThreadId) {
      const found = scopedThreads.find((t) => t.id === selectedThreadId);
      if (found) return found;
    }
    return scopedThreads[0] ?? null;
  }, [scopedThreads, selectedThreadId]);

  const activeMessages = useMemo(
    () => (activeThread ? chatMessages[activeThread.id] ?? [] : []),
    [activeThread, chatMessages]
  );

  // Subscribe to real-time Firestore messages & mark read
  useEffect(() => {
    if (!activeThread) return;
    markChatThreadRead(activeThread.id, role);
    const unsub = subscribeToThreadMessages(activeThread.id);
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeThread?.id, role]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length, activeThread?.id]);

  const handleSend = async (textOverride?: string) => {
    const content = (textOverride ?? draftText).trim();
    if (!activeThread || !content || sending) return;
    setSending(true);
    if (!textOverride) setDraftText('');
    try {
      await sendChatMessage(activeThread.id, content, role);
    } finally {
      setSending(false);
    }
  };

  const handleStartNewChat = async () => {
    const targetId = newChatPropId || visibleProperties[0]?.id;
    if (!targetId) return;
    const thread = await startOrGetChatThread(targetId);
    if (thread) {
      setSelectedThreadId(thread.id);
      setMobileShowThread(true);
      setPickerOpen(false);
    }
  };

  const quickReplies =
    role === 'student' ? STUDENT_QUICK_REPLIES : OWNER_QUICK_REPLIES;

  return (
    <div className="space-y-4 pb-24 lg:pb-10">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9EAE6] bg-white px-5 py-4 shadow-xs">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-xl font-extrabold text-[#242824] sm:text-2xl">
            <MessageCircle className="h-6 w-6 text-[#174B3B]" />
            {role === 'student'
              ? 'Direct Owner Chats'
              : 'Student Messages & Live Chat'}
          </h1>
          <p className="mt-0.5 text-xs text-[#777F79] sm:text-sm">
            {role === 'student'
              ? 'Chat directly with PG & hostel owners about beds, rent, meals, and visits.'
              : 'Reply live to students inquiring about your PG and hostel listings.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {role === 'student' && (
            <Button
              type="button"
              size="sm"
              onClick={() => setPickerOpen((o) => !o)}
            >
              <Plus className="h-4 w-4" />
              New Chat
            </Button>
          )}
          <Link href={role === 'student' ? '/enquiries' : '/owner/enquiries'}>
            <Button variant="outline" size="sm">
              {role === 'student' ? 'My Enquiries' : 'Formal Enquiries'}
            </Button>
          </Link>
        </div>
      </div>

      {/* Quick Start Property Chat Picker (Student) */}
      {role === 'student' && pickerOpen && (
        <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#E9EAE6] bg-white p-4 shadow-xs">
          <div className="min-w-[220px] flex-1">
            <label className="text-xs font-semibold text-[#242824]">
              Choose PG or Hostel to Message
            </label>
            <select
              value={newChatPropId || visibleProperties[0]?.id || ''}
              onChange={(e) => setNewChatPropId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-sm text-[#242824] focus:border-[#174B3B] focus:outline-none"
            >
              {visibleProperties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.locality}, {p.city}) — Owner: {p.ownerName}
                </option>
              ))}
            </select>
          </div>
          <Button type="button" size="sm" onClick={handleStartNewChat}>
            Start Chat
          </Button>
        </div>
      )}

      {scopedThreads.length === 0 ? (
        <EmptyState
          title="No conversations yet"
          description={
            role === 'student'
              ? 'Open any PG or hostel page and tap "Chat with Owner", or click "New Chat" above.'
              : 'When students message you on any of your listings, live chats will appear here.'
          }
          action={
            role === 'student' ? (
              <Link href="/search">
                <Button>Explore Stays</Button>
              </Link>
            ) : (
              <Link href="/owner/properties">
                <Button>View My Properties</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="grid min-h-[540px] w-full max-w-full grid-cols-1 overflow-hidden rounded-3xl border border-[#E9EAE6] bg-white shadow-sm lg:grid-cols-12">
          {/* Left: Thread List */}
          <div
            className={`min-w-0 w-full border-b border-[#E9EAE6] lg:col-span-4 lg:border-b-0 lg:border-r ${
              mobileShowThread && activeThread ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="border-b border-[#E9EAE6] bg-[#FAF7F0] px-4 py-3 text-xs font-bold uppercase tracking-wide text-[#777F79]">
              Conversations ({scopedThreads.length})
            </div>

            <div className="max-h-[520px] divide-y divide-[#E9EAE6] overflow-y-auto">
              {scopedThreads.map((thread) => {
                const isSelected = activeThread?.id === thread.id;
                const unread =
                  role === 'student'
                    ? thread.unreadByStudent
                    : thread.unreadByOwner;
                const counterpartName =
                  role === 'student' ? thread.ownerName : thread.studentName;

                return (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => {
                      setSelectedThreadId(thread.id);
                      setMobileShowThread(true);
                      markChatThreadRead(thread.id, role);
                    }}
                    className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition ${
                      isSelected
                        ? 'bg-[#FAF7F0]'
                        : 'bg-white hover:bg-[#FAF7F0]/60'
                    }`}
                  >
                    <div
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isSelected
                          ? 'bg-[#174B3B] text-white'
                          : 'bg-[#FAF7F0] text-[#242824]'
                      }`}
                    >
                      {role === 'student' ? (
                        <Building2 className="h-4 w-4" />
                      ) : (
                        <User className="h-4 w-4" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-heading text-sm font-bold text-[#242824]">
                          {counterpartName}
                        </span>
                        <span className="shrink-0 text-[10px] text-[#777F79]">
                          {formatMessageTime(thread.lastMessageAt)}
                        </span>
                      </div>
                      <div className="truncate text-[11px] font-semibold text-[#174B3B]">
                        {thread.propertyName}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="truncate text-xs text-[#777F79]">
                          {thread.lastMessage}
                        </span>
                        {unread > 0 && (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#E87932] px-1.5 text-[10px] font-bold text-white">
                            {unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Conversation */}
          <div
            className={`min-w-0 w-full flex flex-col lg:col-span-8 ${
              !mobileShowThread && activeThread ? 'hidden lg:flex' : 'flex'
            }`}
          >
            {activeThread ? (
              <>
                {/* Conversation Top Bar */}
                <div className="flex items-center justify-between gap-3 border-b border-[#E9EAE6] bg-white px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMobileShowThread(false)}
                      aria-label="Back to chats list"
                      className="rounded-full p-1.5 text-[#777F79] hover:bg-[#FAF7F0] lg:hidden"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div className="min-w-0">
                      <div className="truncate font-heading text-sm font-bold text-[#242824]">
                        {role === 'student'
                          ? activeThread.ownerName
                          : activeThread.studentName}
                      </div>
                      <div className="truncate text-xs text-[#777F79]">
                        {activeThread.propertyName}
                        {activeThread.propertyLocality
                          ? ` • ${activeThread.propertyLocality}`
                          : ''}
                      </div>
                    </div>
                  </div>

                  <Link
                    href={`/property/${activeThread.propertyId}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E9EAE6] px-3 py-1.5 text-xs font-semibold text-[#242824] transition hover:border-[#174B3B] hover:text-[#174B3B]"
                  >
                    <span>View Listing</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>

                {/* Messages Scroll Area */}
                <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF7F0] p-4">
                  {activeMessages.length === 0 ? (
                    <div className="mx-auto max-w-md rounded-2xl border border-[#E9EAE6] bg-white p-5 text-center text-xs text-[#777F79]">
                      Start chatting about{' '}
                      <strong className="text-[#242824]">
                        {activeThread.propertyName}
                      </strong>
                      . Tap a quick message below or write your question.
                    </div>
                  ) : (
                    activeMessages.map((msg) => {
                      const isSelf = msg.senderRole === role;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            isSelf ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs ${
                              isSelf
                                ? 'rounded-br-sm bg-[#174B3B] text-white'
                                : 'rounded-bl-sm border border-[#E9EAE6] bg-white text-[#242824]'
                            }`}
                          >
                            <div
                              className={`mb-0.5 text-[10px] font-semibold ${
                                isSelf ? 'text-white/85' : 'text-[#E87932]'
                              }`}
                            >
                              {msg.senderName} •{' '}
                              {msg.senderRole === 'owner' ? 'Owner' : 'Student'}
                            </div>
                            <p className="whitespace-pre-wrap break-words leading-relaxed">
                              {msg.text}
                            </p>
                          </div>
                          <span className="mt-1 px-1 text-[10px] text-[#777F79]">
                            {formatMessageTime(msg.createdAt)}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Reply Chips */}
                <div className="flex flex-wrap gap-1.5 border-t border-[#E9EAE6] bg-white px-4 pt-2.5">
                  {quickReplies.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void handleSend(q)}
                      className="rounded-full border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-1 text-[11px] font-medium text-[#242824] transition hover:border-[#174B3B] hover:text-[#174B3B]"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Composer Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleSend();
                  }}
                  className="flex min-w-0 w-full items-center gap-2 bg-white p-3.5"
                >
                  <input
                    type="text"
                    placeholder={
                      role === 'student'
                        ? 'Message the property owner...'
                        : 'Reply to the student...'
                    }
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    className="min-w-0 flex-1 rounded-full border border-[#E9EAE6] bg-[#FAF7F0] px-4 py-2.5 text-sm text-[#242824] outline-none focus:border-[#174B3B] focus:bg-white"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={sending || !draftText.trim()}
                    aria-label="Send message"
                    className="shrink-0"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">Send</span>
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-8 text-sm text-[#777F79]">
                Select a conversation on the left to start messaging.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
