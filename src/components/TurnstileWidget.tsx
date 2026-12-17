'use client';

import React, { useEffect, useRef } from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { useHydrated } from '@/lib/useHydrated';

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        }
      ) => void;
    };
  }
}

export function TurnstileWidget({ onVerify }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hydrated = useHydrated();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

  const isLocalhost =
    hydrated &&
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '::1');

  const missingOnLiveHost = Boolean(!siteKey && hydrated && !isLocalhost);

  useEffect(() => {
    if (!hydrated) return;

    if (!siteKey) {
      if (isLocalhost) {
        onVerify('localhost-preview-unconfigured');
      } else {
        onVerify('');
      }
      return;
    }

    const renderWidget = () => {
      if (containerRef.current && window.turnstile) {
        containerRef.current.replaceChildren();
        window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          callback: onVerify,
          'expired-callback': () => onVerify(''),
          'error-callback': () => onVerify(''),
        });
      }
    };

    const scriptId = 'cf-turnstile-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.defer = true;
      script.onload = renderWidget;
      document.head.appendChild(script);
    } else {
      renderWidget();
    }
  }, [hydrated, isLocalhost, siteKey, onVerify]);

  if (!siteKey) {
    if (missingOnLiveHost) {
      return (
        <div className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>
            Bot verification is not configured. Set NEXT_PUBLIC_TURNSTILE_SITE_KEY.
          </span>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-1.5 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-[11px] text-[#777F79]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#174B3B]" />
        <span>Turnstile preview mode (localhost only — add site key before deploy)</span>
      </div>
    );
  }

  return <div ref={containerRef} className="my-2" />;
}
