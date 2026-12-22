'use client';

import { useState } from 'react';
import { Eye, EyeOff, KeyRound, User } from 'lucide-react';
import AppShell from '@/components/AppShell';
import ImageUpload from '@/components/ImageUpload';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/lib/api';
import {
  changeAdminPassword,
  updateAdminProfile,
} from '@/services/authService';

export default function ProfilePage() {
  const { admin, setAdmin } = useAuth();

  // Profile form (null means use current admin value until edited)
  const [draftName, setDraftName] = useState(null);
  const [draftEmail, setDraftEmail] = useState(null);
  const [draftPhoto, setDraftPhoto] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const name = draftName ?? admin?.name ?? '';
  const email = draftEmail ?? admin?.email ?? '';
  const profilePhoto = draftPhoto ?? admin?.profilePhoto ?? '';

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setSavingProfile(true);
    try {
      const data = await updateAdminProfile({
        name: name.trim(),
        email: email.trim(),
        profilePhoto: profilePhoto.trim(),
      });
      if (data.admin) {
        setAdmin(data.admin);
        setDraftName(null);
        setDraftEmail(null);
        setDraftPhoto(null);
      }
      setProfileSuccess('Profile updated successfully.');
    } catch (err) {
      setProfileError(getErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await changeAdminPassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess('Password updated successfully.');
    } catch (err) {
      setPasswordError(getErrorMessage(err, 'Failed to update password'));
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <AppShell
      title="Admin Profile"
      subtitle="Update your name, profile photo, email, and password"
    >
      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        {/* Profile Details */}
        <section className="min-w-0 rounded-2xl border border-[#e6e8e4] bg-white p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f4f0] text-[#0e4d45]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#161e1c]">
                Profile Information
              </h2>
              <p className="text-xs text-[#5c6864]">
                Manage your administrator identity
              </p>
            </div>
          </div>

          {profileError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {profileError}
            </div>
          )}
          {profileSuccess && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
              {profileSuccess}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <ImageUpload
              value={profilePhoto}
              onChange={setDraftPhoto}
              fallbackText={name || 'AD'}
              label="Profile Photo"
            />

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setDraftEmail(e.target.value)}
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#0e4d45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a3b35] disabled:opacity-60 sm:min-h-0"
            >
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>

        {/* Change Password */}
        <section className="min-w-0 rounded-2xl border border-[#e6e8e4] bg-white p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e8f4f0] text-[#0e4d45]">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#161e1c]">
                  Change Password
                </h2>
                <p className="text-xs text-[#5c6864]">
                  Use at least 6 characters
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowPasswords((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#e6e8e4] px-2.5 py-1.5 text-xs font-medium text-[#5c6864] hover:bg-[#f4f5f2]"
            >
              {showPasswords ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Show
                </>
              )}
            </button>
          </div>

          {passwordError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {passwordError}
            </div>
          )}
          {passwordSuccess && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800">
              {passwordSuccess}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Current Password <span className="text-red-500">*</span>
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                New Password <span className="text-red-500">*</span>
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#161e1c]">
                Confirm New Password <span className="text-red-500">*</span>
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-[#e6e8e4] bg-[#f7f8f6] px-3.5 py-2 text-sm outline-none focus:border-[#0e4d45] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#0e4d45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a3b35] disabled:opacity-60 sm:min-h-0"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
