import React, { useEffect, useState, useRef } from 'react';
import { Search, Server, Brain, RotateCcw, CheckCircle2, AlertCircle, User, Settings, LogOut, ChevronDown, Sparkles, Globe, ShieldCheck, LayoutDashboard, Bot, Building2, History } from 'lucide-react';
import { VendorLensAIIcon } from './VendorLensAIIcon';
import { apiClient, UserProfile } from '../services/api';
import { ProfileModal } from './ProfileModal';
import { RestockModal } from './RestockModal';
import { useLanguage } from '../i18n/LanguageContext';
import { Language } from '../i18n/translations';
import { NavTab } from './Sidebar';

interface TopNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onResetState: () => void;
  onLogout: () => void;
  profile: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  onNavigateAgent: (query?: string) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  currentTab,
  onSelectTab,
  onResetState,
  onLogout,
  profile,
  onUpdateProfile,
  onNavigateAgent,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const [backendConnected, setBackendConnected] = useState<boolean | null>(null);
  const [resetting, setResetting] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showRestockModal, setShowRestockModal] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiClient.checkHealth()
      .then(() => setBackendConnected(true))
      .catch(() => setBackendConnected(false));

    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleReset = async () => {
    if (!confirm(t('resetDemoPrompt'))) return;
    try {
      setResetting(true);
      await apiClient.resetState();
      onResetState();
      window.alert(t('resetSuccess'));
    } catch (err) {
      window.alert(t('resetFailed'));
    } finally {
      setResetting(false);
    }
  };

  const getInitials = (str: string) => {
    return str.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getScriptFontClass = () => {
    if (language === 'en') return 'font-script-en text-2xl font-bold';
    return 'text-xl font-bold';
  };

  const navItems: { id: NavTab; labelKey: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', labelKey: 'overview', icon: LayoutDashboard },
    { id: 'agent', labelKey: 'aiAgent', icon: VendorLensAIIcon },
    { id: 'suppliers', labelKey: 'suppliers', icon: Building2 },
    { id: 'orders', labelKey: 'purchaseHistory', icon: History },
    { id: 'memory', labelKey: 'memoryIntelligence', icon: Brain },
  ];

  return (
    <div className="sticky top-0 z-30 w-full bg-[#F7F1E9] border-b border-[#E8D8C5] shadow-xs font-sans box-border">
      {/* Navbar 1 — Main Application Navigation */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 w-full box-border">
        {/* Left: Logo & Brand Name */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-[#B65332] text-white flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className={`${getScriptFontClass()} font-bold text-[#49372C] tracking-tight`}>VendorLens</span>
        </div>

        {/* Center: Main Navigation Items (Desktop) */}
        <nav className="hidden md:flex items-center space-x-6 lg:space-x-8 h-full">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`h-full px-2 flex items-center gap-2 text-sm font-medium transition-colors border-b-2 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'border-[#B65332] text-[#B65332] font-semibold'
                    : 'border-transparent text-[#49372C]/70 hover:text-[#49372C]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#B65332]' : 'text-[#49372C]/50'}`} />
                <span>{t(item.labelKey)}</span>
              </button>
            );
          })}
        </nav>

        {/* Right side label on Navbar 1 */}
        <div className="hidden md:flex items-center gap-2 text-xs text-[#49372C]/60 font-medium">
          <span>{t('enterpriseAI')}</span>
        </div>
      </header>

      {/* Navbar 2 — Application Controls */}
      <div className="border-t border-[#E8D8C5] bg-[#F7F1E9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 w-full box-border">
          {/* Mobile Navigation Tabs */}
          <div className="flex md:hidden items-center gap-2 overflow-x-auto py-1 w-full no-scrollbar">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap flex items-center gap-1.5 cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#B65332] text-white font-semibold shadow-xs'
                      : 'bg-[#E8D8C5]/50 text-[#49372C] hover:bg-[#E8D8C5]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t(item.labelKey)}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop Left side breadcrumb/status on Navbar 2 */}
          <div className="hidden md:flex items-center gap-3 text-xs text-[#49372C]/70 font-medium shrink-0">
            <span>{t('workspace')}: <strong className="text-[#49372C]">{t('workspacePrimary')}</strong></span>
          </div>

          {/* Right side controls: Language, Restock with AI, Backend Status, Reset Demo, Profile */}
          <div className="flex items-center gap-3 shrink-0 ml-auto">
            {/* Language Selector */}
            <div className="hidden sm:flex items-center gap-1.5 bg-white border border-[#E8D8C5] hover:border-[#B65332]/50 rounded-xl px-3 py-1.5 text-xs font-medium text-[#49372C] shadow-xs transition-all">
              <Globe className="w-3.5 h-3.5 text-[#49372C]/60" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-transparent border-none text-xs font-semibold text-[#49372C] focus:outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>

            {/* Restock with AI Button */}
            <button
              onClick={() => setShowRestockModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#000000] hover:bg-[#222222] text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>{t('restockWithAI')}</span>
            </button>

            {/* Backend Status */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#E8D8C5]/40 rounded-lg border border-[#E8D8C5] text-xs font-medium">
              <Server className="w-3.5 h-3.5 text-[#49372C]/60" />
              <span className="text-[#49372C]/80">{t('backend')}:</span>
              {backendConnected === null ? (
                <span className="text-amber-600 font-semibold">{t('checking')}</span>
              ) : backendConnected ? (
                <span className="text-emerald-600 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {t('backendConnected')}
                </span>
              ) : (
                <span className="text-rose-600 flex items-center gap-1 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" /> {t('backendOffline')}
                </span>
              )}
            </div>

            {/* Reset Demo */}
            <button
              onClick={handleReset}
              disabled={resetting}
              title={t('resetDemo')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#49372C] bg-[#E8D8C5]/50 hover:bg-[#E8D8C5] rounded-lg border border-[#E8D8C5] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{t('resetDemo')}</span>
            </button>

            {/* Profile Dropdown */}
            <div className="relative pl-3 border-l border-[#E8D8C5]" ref={profileRef}>
              <button
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#49372C] text-white font-semibold text-xs flex items-center justify-center overflow-hidden border border-[#E8D8C5] shadow-xs">
                  {profile.avatarUrl ? (
                    <img src={profile.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span>{getInitials(profile.name)}</span>
                  )}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-[#49372C] group-hover:text-[#B65332] transition-colors">{profile.name}</p>
                  <p className="text-[10px] text-[#49372C]/60">{profile.role}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#49372C]/60" />
              </button>

              {showProfileDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#E8D8C5] rounded-xl shadow-xl py-1.5 z-50">
                  <div className="px-4 py-2 border-b border-[#E8D8C5]/50">
                    <p className="text-xs font-bold text-[#49372C]">{profile.name}</p>
                    <p className="text-[11px] text-[#49372C]/60 truncate">{profile.email}</p>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setShowProfileDropdown(false);
                        setShowProfileModal(true);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-[#49372C] hover:bg-[#E8D8C5]/30 flex items-center gap-2 cursor-pointer"
                    >
                      <User className="w-4 h-4 text-[#49372C]/60" />
                      <span>{t('profile')}</span>
                    </button>
                    <button
                      onClick={() => {
                        setShowProfileDropdown(false);
                        setShowProfileModal(true);
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-[#49372C] hover:bg-[#E8D8C5]/30 flex items-center gap-2 cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-[#49372C]/60" />
                      <span>{t('settings')}</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-[#E8D8C5]/50">
                    <button
                      onClick={() => {
                        setShowProfileDropdown(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showProfileModal && (
        <ProfileModal
          profile={profile}
          onClose={() => setShowProfileModal(false)}
          onUpdateProfile={onUpdateProfile}
        />
      )}

      {showRestockModal && (
        <RestockModal
          onClose={() => setShowRestockModal(false)}
          onOrderCreated={() => {
            // Can trigger refresh if needed
          }}
        />
      )}
    </div>
  );
};
