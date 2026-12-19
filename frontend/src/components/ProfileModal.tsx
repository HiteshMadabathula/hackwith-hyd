import React, { useState } from 'react';
import { X, User, Mail, Shield, Upload, Trash2, CheckCircle2 } from 'lucide-react';
import { UserProfile, apiClient } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

interface ProfileModalProps {
  profile: UserProfile;
  onClose: () => void;
  onUpdateProfile: (updated: UserProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ profile, onClose, onUpdateProfile }) => {
  const { t } = useLanguage();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [role, setRole] = useState(profile.role);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const getInitials = (str: string) => {
    return str
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await apiClient.updateProfile({ name, email, role, avatarUrl });
      onUpdateProfile(res.profile);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1200);
    } catch (err) {
      alert('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#49372C]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-[#E8D8C5] shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-[#E8D8C5]/50 pb-4">
          <div>
            <h3 className="text-lg font-bold text-[#49372C]">{t('profileModalTitle')}</h3>
            <p className="text-xs text-[#49372C]/70">{t('profileModalSub')}</p>
          </div>
          <button onClick={onClose} className="p-2 text-[#49372C]/50 hover:text-[#49372C] rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {success && (
          <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{t('profileUpdatedSuccess')}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {/* Avatar Preview & Upload */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#49372C] text-white font-bold text-lg flex items-center justify-center overflow-hidden border-2 border-[#E8D8C5] shadow-sm shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span>{getInitials(name || 'User')}</span>
              )}
            </div>

            <div className="space-y-2 flex-1">
              <label className="block text-xs font-semibold text-[#49372C]">{t('profilePic')}</label>
              <div className="flex items-center gap-2">
                <label className="cursor-pointer px-3 py-1.5 bg-[#F7F1E9] hover:bg-[#E8D8C5] text-[#49372C] rounded-lg text-xs font-medium flex items-center gap-1.5 border border-[#E8D8C5] transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t('uploadImage')}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-rose-200 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t('remove')}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('fullName')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-lg px-3 py-2 text-sm text-[#49372C] focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('emailAddress')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-lg px-3 py-2 text-sm text-[#49372C] focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('roleTitle')}</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              className="w-full bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-lg px-3 py-2 text-sm text-[#49372C] focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8D8C5]/50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#E8D8C5] rounded-lg text-sm font-medium text-[#49372C] hover:bg-[#F7F1E9] cursor-pointer"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-[#B65332] hover:bg-[#9E4528] text-white rounded-lg text-sm font-medium shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {saving ? '...' : t('saveChanges')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
