'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteUser, updatePassword } from 'firebase/auth';
import { deleteDoc, doc } from 'firebase/firestore';
import {
  AlertTriangle,
  CheckCircle2,
  Globe,
  KeyRound,
  Settings,
  Trash2,
} from 'lucide-react';
import { auth, db } from '@/lib/firebase';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';
import { LANGUAGE_LABELS } from '@/lib/i18n';
import { Language } from '@/types/studentstay';
import { StudentAuthGuard } from '@/components/StudentAuthGuard';
import { Button } from '@/components/ui/Button';

export default function SettingsPage() {
  const router = useRouter();
  const { language, setLanguage, notificationPrefs, updateNotificationPrefs } =
    useApp();
  const { user, signOut } = useAuth();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (!user || !auth?.currentUser) {
      setPasswordStatus({
        type: 'error',
        text: 'Sign in with an email/password account to change your password.',
      });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordStatus({
        type: 'error',
        text: 'Password must be at least 6 characters long.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: 'error',
        text: 'Passwords do not match.',
      });
      return;
    }

    setUpdatingPassword(true);
    try {
      await updatePassword(auth.currentUser, newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus({
        type: 'success',
        text: 'Password updated successfully.',
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to update password.';
      setPasswordStatus({
        type: 'error',
        text: msg.includes('requires-recent-login')
          ? 'For security, please log out and log back in before changing your password.'
          : msg,
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError('');
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      setDeleteError('Type DELETE to confirm account deletion.');
      return;
    }
    if (!auth?.currentUser) {
      await signOut();
      router.push('/onboarding');
      return;
    }

    setDeleting(true);
    try {
      const uid = auth.currentUser.uid;
      if (db) {
        await deleteDoc(doc(db, 'users', uid)).catch(() => {});
      }
      await deleteUser(auth.currentUser);
      await signOut();
      router.push('/onboarding');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to delete account.';
      setDeleteError(
        msg.includes('requires-recent-login')
          ? 'Please log out and sign in again before permanently deleting your account.'
          : msg
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <StudentAuthGuard>
      <div className="mx-auto max-w-2xl space-y-6 pb-24 lg:pb-12">
        <div>
          <h1 className="flex items-center gap-2 font-heading text-2xl font-extrabold text-[#242824]">
            <Settings className="h-6 w-6 text-[#174B3B]" />
            Preferences &amp; Security
          </h1>
          <p className="text-sm text-[#777F79]">
            Manage your language, persistent notification preferences, password,
            and account.
          </p>
        </div>

        {/* Preferences */}
        <div className="space-y-4 rounded-2xl border border-[#E9EAE6] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-[#174B3B]" />
              <div>
                <div className="text-sm font-bold text-[#242824]">
                  Preferred Language
                </div>
                <div className="text-xs text-[#777F79]">
                  Choose English, Hindi, or Kannada
                </div>
              </div>
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#242824] focus:border-[#174B3B] focus:outline-none"
            >
              {(Object.keys(LANGUAGE_LABELS) as Language[]).map((lang) => (
                <option key={lang} value={lang}>
                  {LANGUAGE_LABELS[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3 border-t border-[#E9EAE6] pt-4">
            <label className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#242824]">
                Owner Enquiry &amp; Booking Alerts
              </span>
              <input
                type="checkbox"
                checked={notificationPrefs.enquiryAlerts}
                onChange={(e) =>
                  updateNotificationPrefs({
                    ...notificationPrefs,
                    enquiryAlerts: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#174B3B]"
              />
            </label>
            <label className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#242824]">
                Saved Stay Availability Updates
              </span>
              <input
                type="checkbox"
                checked={notificationPrefs.availabilityAlerts}
                onChange={(e) =>
                  updateNotificationPrefs({
                    ...notificationPrefs,
                    availabilityAlerts: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#174B3B]"
              />
            </label>
          </div>
        </div>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordChange}
          className="space-y-4 rounded-2xl border border-[#E9EAE6] bg-white p-6 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[#174B3B]" />
            <h2 className="font-heading text-base font-bold text-[#242824]">
              Change Password
            </h2>
          </div>
          <p className="text-xs text-[#777F79]">
            Update your password if you signed up with Email &amp; Password.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="password"
              placeholder="New Password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="rounded-xl border border-[#E9EAE6] bg-[#FAF7F0] px-3.5 py-2.5 text-sm text-[#242824] focus:border-[#174B3B] focus:bg-white focus:outline-none"
            />
          </div>

          {passwordStatus && (
            <div
              className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
                passwordStatus.type === 'success'
                  ? 'border border-[#174B3B]/25 bg-[#174B3B]/5 text-[#242824]'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {passwordStatus.type === 'success' && (
                <CheckCircle2 className="h-4 w-4 text-[#174B3B]" />
              )}
              <span>{passwordStatus.text}</span>
            </div>
          )}

          <Button
            type="submit"
            variant="outline"
            size="sm"
            disabled={updatingPassword}
          >
            {updatingPassword ? 'Updating...' : 'Update Password'}
          </Button>
        </form>

        {/* Delete Account */}
        <div className="space-y-3 rounded-2xl border border-rose-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 text-rose-700">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="font-heading text-base font-bold">
              Delete Account
            </h2>
          </div>
          <p className="text-xs text-[#777F79]">
            Permanently remove your StudentStay sign-in account, profile
            record, and local saved state. This action cannot be undone.
          </p>

          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Type DELETE to confirm"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              className="flex-1 rounded-xl border border-rose-200 bg-rose-50/40 px-3 py-2 text-xs text-[#242824] focus:border-rose-500 focus:outline-none"
            />
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={deleting}
              onClick={handleDeleteAccount}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? 'Deleting...' : 'Delete Account'}
            </Button>
          </div>

          {deleteError && (
            <p className="text-xs font-medium text-rose-700">{deleteError}</p>
          )}
        </div>
      </div>
    </StudentAuthGuard>
  );
}
