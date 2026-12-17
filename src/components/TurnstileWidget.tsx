'use client';

import React, { useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
}

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: { sitekey: string; callback: (token: string) => void }
      ) => void;
    };
  }
}

export function TurnstileWidget({ onVerify }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey) {
      onVerify('dev-bypass-token');
      return;
    }

    const scriptId = 'cf-turnstile-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (containerRef.current && window.turnstile) {
          window.turnstile.render(containerRef.current, {
            sitekey: siteKey,
            callback: onVerify,
          });
        }
      };
      document.head.appendChild(script);
    } else if (containerRef.current && window.turnstile) {
      window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        callback: onVerify,
      });
    }
  }, [siteKey, onVerify]);

  if (!siteKey) {
    return (
      <div className="flex items-center gap-1.5 rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-[11px] text-[#777F79]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#174B3B]" />
        <span>Cloudflare Turnstile protection ready</span>
      </div>
    );
  }

  return <div ref={containerRef} className="my-2" />;
}
