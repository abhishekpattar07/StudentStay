'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Building2, Lock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { LoadingSkeleton } from '@/components/ui/States';

export function StudentAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, guestRole, loading } = useAuth();

  const isAuthorized = Boolean(user) || guestRole === 'student';

  useEffect(() => {
    if (!loading && !isAuthorized) {
      const target = `/login?next=${encodeURIComponent(pathname || '/')}`;
      router.replace(target);
    }
  }, [loading, isAuthorized, pathname, router]);

  if (loading) {
    return (
      <div className="py-6">
        <LoadingSkeleton rows={3} />
      </div>
    );
  }

  if (profile?.role === 'owner' || profile?.role === 'admin') {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="rounded-3xl border border-[#F3F4F6] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F4F6] text-[#F58220]">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-heading text-xl font-extrabold text-[#202124]">
            Separate Account Portal Active
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#6B7280]">
            You are signed in as {profile.role} ({profile.email}). Student
            account routes stay separate from Owner/Admin tools.
          </p>
          <div className="mt-5 space-y-2.5">
            <Link href="/owner/dashboard" className="block">
              <Button fullWidth>Go to Owner Dashboard</Button>
            </Link>
            <Link href="/" className="block">
              <Button variant="outline" fullWidth>
                Browse Public Stays
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="rounded-3xl border border-[#F3F4F6] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3F4F6] text-[#F58220]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-heading text-xl font-extrabold text-[#202124]">
            Student Sign-In Required
          </h1>
          <p className="mt-2 text-xs text-[#6B7280]">
            Redirecting to Sign In so your saved stays, enquiries, and profile
            remain protected...
          </p>
          <div className="mt-5">
            <Link href={`/login?next=${encodeURIComponent(pathname || '/')}`}>
              <Button fullWidth>Continue to Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
