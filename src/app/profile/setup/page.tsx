'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, UserCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { StudentAuthGuard } from '@/components/StudentAuthGuard';
import { Button } from '@/components/ui/Button';

const YEAR_OPTIONS = ['', '1st', '2nd', '3rd', '4th', '5th', 'Other'] as const;

export default function ProfileSetupPage() {
  const { user, profile, updateProfile } = useAuth();

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [collegeInput, setCollegeInput] = useState<string | null>(null);
  const [courseInput, setCourseInput] = useState<string | null>(null);
  const [yearInput, setYearInput] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const name = nameInput ?? profile?.name ?? '';
  const email = emailInput ?? profile?.email ?? user?.email ?? '';
  const phone = phoneInput ?? profile?.phone ?? '';
  const college = collegeInput ?? profile?.college ?? '';
  const course = courseInput ?? profile?.course ?? '';
  const currentYear = yearInput ?? profile?.currentYear ?? '';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setError('Full Name, Email Address, and Mobile Number are required.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        college: college.trim() || undefined,
        course: course.trim() || undefined,
        currentYear:
          (currentYear as '1st' | '2nd' | '3rd' | '4th' | '5th' | 'Other') ||
          undefined,
        profileCompleted: true,
      });
      setSaved(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save profile changes.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <StudentAuthGuard>
      <div className="mx-auto max-w-xl space-y-6 pb-24 lg:pb-12">
        <div className="flex items-center justify-between">
          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B7280] hover:text-[#F58220]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Profile
          </Link>
        </div>

        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#202124]">
            <UserCheck className="h-6 w-6 text-[#F58220]" />
            Edit Student Profile
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Keep your contact details accurate for owner enquiries. College and
            course details are completely optional.
          </p>
        </div>

        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#F3F4F6] bg-white p-6 shadow-xs"
        >
          <div>
            <label className="text-xs font-semibold text-[#202124]">
              Full Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Abhishek Pattar"
              value={name}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-[#202124] focus:border-[#F58220] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#202124]">
              Email Address *
            </label>
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmailInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-[#202124] focus:border-[#F58220] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#202124]">
              Mobile Number *
            </label>
            <input
              type="tel"
              required
              placeholder="+91 98765 43210"
              value={phone}
              onChange={(e) => setPhoneInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-[#202124] focus:border-[#F58220] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="border-t border-[#F3F4F6] pt-4">
            <p className="mb-3 text-xs font-medium text-[#6B7280]">
              Optional study or exam preparation info
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#202124]">
                  College / Institution Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. BLDEA College or leave blank if independent learner"
                  value={college}
                  onChange={(e) => setCollegeInput(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-[#202124] focus:border-[#F58220] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-[#202124]">
                    Course / Preparation (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. BCA, UPSC Preparation, Banking"
                    value={course}
                    onChange={(e) => setCourseInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-[#202124] focus:border-[#F58220] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#202124]">
                    Current Year (Optional)
                  </label>
                  <select
                    value={currentYear}
                    onChange={(e) => setYearInput(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] px-3.5 py-2.5 text-sm text-[#202124] focus:border-[#F58220] focus:bg-white focus:outline-none"
                  >
                    <option value="">Not specified</option>
                    {YEAR_OPTIONS.filter(Boolean).map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {saved && (
            <div className="flex items-center gap-2 rounded-xl border border-[#F58220]/30 bg-[#F58220]/5 px-3.5 py-2.5 text-xs font-semibold text-[#202124]">
              <CheckCircle2 className="h-4 w-4 text-[#F58220]" />
              Profile saved cleanly!
            </div>
          )}

          <Button type="submit" fullWidth disabled={saving}>
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </Button>
        </form>
      </div>
    </StudentAuthGuard>
  );
}
