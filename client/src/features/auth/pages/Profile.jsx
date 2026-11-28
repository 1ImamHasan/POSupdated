import { Eye, EyeOff, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { updateProfile } from '@/features/auth/api/authApi';
import PageHeader from '@/components/layout/PageHeader';
import SectionCard from '@/components/layout/SectionCard';
import { getErrorMessage } from '@/utils/error';

const inputClass = 'w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors';
const labelClass = 'mb-1 block text-xs font-semibold uppercase tracking-wider text-gray-500';

function validate(name, currentPassword, newPassword, confirmPassword) {
  if (!name.trim())                           return 'Name is required.';
  if (newPassword && !currentPassword)        return 'Current password is required to set a new one.';
  if (newPassword && newPassword.length < 8)  return 'New password must be at least 8 characters.';
  if (newPassword && newPassword !== confirmPassword) return 'Passwords do not match.';
  return null;
}

function PasswordField({ label, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className={labelClass}>{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          className={inputClass + ' pr-10'}
          placeholder={placeholder}
        />
        <button
          type="button"
          onClick={() => setShow(p => !p)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          {show ? (
            <EyeOff size={16} />
          ) : (
            <Eye size={16} />
          )}
        </button>
      </div>
    </div>
  );
}

function PasswordStrength({ password }) {
  if (!password) return null;
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const levels = [
    { label: 'Weak',   color: 'bg-red-400' },
    { label: 'Fair',   color: 'bg-orange-400' },
    { label: 'Good',   color: 'bg-yellow-400' },
    { label: 'Strong', color: 'bg-green-500' },
  ];
  const level = levels[score - 1] || levels[0];

  return (
    <div className="mt-1.5 space-y-1">
      <div className="flex gap-1">
        {levels.map((l, i) => (
          <div key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${i < score ? level.color : 'bg-gray-200'}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${
        score <= 1 ? 'text-red-500' : score === 2 ? 'text-orange-500' : score === 3 ? 'text-yellow-600' : 'text-green-600'
      }`}>{level.label}</p>
    </div>
  );
}

export default function Profile() {
  const { user } = useAuth();

  const [name,            setName]            = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword,     setNewPassword]     = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving,          setSaving]          = useState(false);
  const [success,         setSuccess]         = useState('');
  const [error,           setError]           = useState('');

  const nameChanged = name.trim() !== (user?.name || '').trim();
  const passwordFilled = currentPassword || newPassword || confirmPassword;

  async function handleSave() {
    setError('');
    setSuccess('');

    const validationError = validate(name, currentPassword, newPassword, confirmPassword);
    if (validationError) { setError(validationError); return; }

    setSaving(true);
    try {
      const payload = { name: name.trim() };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword     = newPassword;
      }
      await updateProfile(payload);
      setSuccess('Profile updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const initial = user?.name?.charAt(0).toUpperCase() || '?';

  return (
    <div className="space-y-4 max-w-lg mx-auto">
      <PageHeader title="My Profile" subtitle="Update your name and password" />

      {/* User Info Card */}
      <div className="flex items-center gap-4 rounded-2xl bg-white border border-gray-200 p-5 shadow-sm">
        <div className="relative shrink-0">
          <div className="w-16 h-16 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-2xl shadow-md">
            {initial}
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-green-400 border-2 border-white" />
        </div>
        <div className="min-w-0">
          <p className="text-lg font-bold text-gray-800 truncate">{user?.name}</p>
          <p className="text-sm text-gray-500 truncate">{user?.email}</p>
        </div>
      </div>

      {/* Edit Form */}
      <SectionCard title="Edit Profile">
        <div className="space-y-4">

          {/* Alerts */}
          {success && (
            <div className="flex items-center gap-2 rounded-xl bg-green-50 border border-green-200 px-4 py-3">
              <CheckCircle size={16} className="text-green-600 shrink-0" />
              <p className="text-sm text-green-700 font-medium">{success}</p>
            </div>
          )}
          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3">
              <AlertCircle size={16} className="text-red-500 shrink-0" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Name */}
          <div>
            <label className={labelClass}>Full Name</label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); setSuccess(''); }}
              className={inputClass}
              placeholder="Your name"
            />
          </div>

          {/* Email — read only */}
          <div>
            <label className={labelClass}>Email Address</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-400 cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-gray-400">Email cannot be changed here. Contact admin.</p>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 pt-1">
            <hr className="flex-1 border-gray-100" />
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Change Password
            </span>
            <hr className="flex-1 border-gray-100" />
          </div>

          <PasswordField
            label="Current Password"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            placeholder="Enter current password"
          />
          <div>
            <PasswordField
              label="New Password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Min 8 characters"
            />
            <PasswordStrength password={newPassword} />
          </div>
          <PasswordField
            label="Confirm New Password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password"
          />
          {newPassword && confirmPassword && newPassword !== confirmPassword && (
            <p className="text-xs text-red-500 -mt-2">Passwords do not match.</p>
          )}

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saving || (!nameChanged && !passwordFilled)}
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                Saving...
              </span>
            ) : 'Save Changes'}
          </button>

        </div>
      </SectionCard>
    </div>
  );
}
