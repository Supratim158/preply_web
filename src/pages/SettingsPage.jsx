import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Palette,
  Check,
  Lock,
  Trash2,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import GlassCard from '../components/common/GlassCard';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { profileService } from '../services/profileService';
import { extractErrorMessage } from '../services/api';

export default function SettingsPage() {
  const { theme, setTheme, themes } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [passwords, setPasswords] = useState({ current: '', next: '' });
  const [changingPwd, setChangingPwd] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleThemeChange = (id) => {
    setTheme(id);
    const chosen = themes.find((t) => t.id === id);
    toast.success(`Theme switched to ${chosen?.name || id}`);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!passwords.current || passwords.next.length < 6) {
      toast.error('Enter current password and new password (min 6 chars)');
      return;
    }
    setChangingPwd(true);
    try {
      const res = await authService.changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.next,
      });
      toast.success(res.message || 'Password updated successfully');
      setPasswords({ current: '', next: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update password'));
    } finally {
      setChangingPwd(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await profileService.deleteAccount();
      toast.success('Account deleted');
      logout();
      navigate('/');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete account'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F5F5F5]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#999999]">
          Customize your workspace appearance, security, and account preferences.
        </p>
      </div>

      {/* Theme Switcher */}
      <GlassCard glow className="p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D97736]/15 text-[#E7B66B]">
            <Palette className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#F5F5F5]">
              Appearance & Theme
            </h2>
            <p className="text-xs text-[#999999]">
              Choose your preferred visual theme across Preply
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {themes.map((t) => {
            const active = theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleThemeChange(t.id)}
                className={`relative flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-[#D97736] bg-[#D97736]/10 shadow-[0_0_20px_-6px_rgba(217,119,54,0.45)]'
                    : 'border-white/[0.08] bg-[#101010] hover:border-[#D97736]/40'
                }`}
              >
                <div className="mb-3 flex w-full items-center justify-between">
                  <div
                    className="flex h-10 w-16 items-center justify-center gap-1.5 rounded-lg border border-white/10 p-1.5"
                    style={{ backgroundColor: t.previewBg }}
                  >
                    <span
                      className="h-5 w-6 rounded"
                      style={{ backgroundColor: t.previewCard }}
                    />
                    <span
                      className="h-5 w-3 rounded"
                      style={{ backgroundColor: t.previewAccent }}
                    />
                  </div>
                  {active && (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#D97736] text-[#080808]">
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-[#F5F5F5]">{t.name}</p>
                <p className="mt-1 text-xs text-[#999999]">{t.description}</p>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Change Password for Local Accounts */}
      {user?.authProvider !== 'google' && (
        <GlassCard className="p-6">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#F5F5F5]">
            <Lock className="h-4 w-4 text-[#E7B66B]" />
            Change Password
          </h3>
          <form onSubmit={handleChangePassword} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="password"
              placeholder="Current Password"
              value={passwords.current}
              onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
              className="rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5]"
            />
            <input
              type="password"
              placeholder="New Password (min 6 chars)"
              value={passwords.next}
              onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))}
              className="rounded-xl border border-white/[0.1] bg-[#101010] px-4 py-2.5 text-sm text-[#F5F5F5]"
            />
            <button
              type="submit"
              disabled={changingPwd}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D97736]/40 bg-[#D97736]/15 px-4 py-2.5 text-sm font-medium text-[#E7B66B] hover:bg-[#D97736]/25"
            >
              {changingPwd ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Password'}
            </button>
          </form>
        </GlassCard>
      )}

      {/* Danger Zone */}
      <GlassCard className="border-red-500/20 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-red-400">
              <AlertTriangle className="h-4 w-4" />
              Danger Zone
            </h3>
            <p className="mt-1 text-xs text-[#999999]">
              Permanently delete your Preply account and associated profile.
            </p>
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Account
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={handleDeleteAccount}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="rounded-xl border border-white/[0.1] px-3 py-2 text-xs text-[#999999]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
