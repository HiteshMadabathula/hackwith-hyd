import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, Eye, EyeOff, ArrowRight, AlertCircle, Copy, Check, Globe } from 'lucide-react';
import { ProcurementNetworkBackground } from '../components/ProcurementNetworkBackground';
import { useLanguage } from '../i18n/LanguageContext';
import { Language } from '../i18n/translations';

interface LoginViewProps {
  onLoginSuccess: (email: string, name: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const { language, setLanguage, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setLoading(true);
    setError(null);

    setTimeout(() => {
      setLoading(false);
      onLoginSuccess(email, 'Hitesh Ram');
    }, 600);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('hitesh.ram@vendorlens.ai');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleCopyPassword = () => {
    navigator.clipboard.writeText('Password123!');
    setCopiedPassword(true);
    setTimeout(() => setCopiedPassword(false), 2000);
  };

  const handleFillDemo = () => {
    setEmail('hitesh.ram@vendorlens.ai');
    setPassword('Password123!');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F7F1E9] flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Animated Procurement Intelligence Ecosystem Background */}
      <ProcurementNetworkBackground />

      {/* Top right language selector on login */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm border border-[#E8D8C5] hover:border-[#B65332]/50 rounded-xl px-3.5 py-2 text-xs font-medium text-[#49372C] shadow-md transition-all">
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

      {/* Login Card */}
      <div className="max-w-md w-full bg-white border border-[#E8D8C5] rounded-2xl p-8 shadow-2xl shadow-[#49372C]/10 relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-[#B65332] text-white flex items-center justify-center mx-auto shadow-md">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#49372C] tracking-tight">VendorLens</h1>
          <p className="text-xs text-[#49372C]/70 font-medium">{t('loginPlatform')}</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('emailAddress')}</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#49372C]/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@vendorlens.ai"
                required
                className="w-full bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-lg pl-9 pr-4 py-2.5 text-sm text-[#49372C] placeholder-[#49372C]/40 focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('password')}</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#49372C]/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-lg pl-9 pr-10 py-2.5 text-sm text-[#49372C] placeholder-[#49372C]/40 focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#49372C]/40 hover:text-[#49372C] transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#B65332] hover:bg-[#9E4528] text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50 mt-2 cursor-pointer"
          >
            <span>{loading ? t('authenticating') : t('signIn')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Access Details Section */}
        <div className="pt-5 border-t border-[#E8D8C5]/50 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#49372C]/70 uppercase tracking-wider">{t('demoAccess')}</span>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-xs font-medium text-[#B65332] underline hover:text-[#9E4528] transition-colors cursor-pointer"
            >
              {t('quickFillDemo')}
            </button>
          </div>

          <div className="bg-[#F7F1E9] rounded-lg p-3 border border-[#E8D8C5] space-y-2 text-xs">
            <div className="flex items-center justify-between text-[#49372C]">
              <span className="truncate pr-2">
                <strong className="text-[#49372C]">{t('emailAddress')}:</strong> hitesh.ram@vendorlens.ai
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="p-1 hover:bg-[#E8D8C5] rounded text-[#49372C]/70 hover:text-[#49372C] transition-colors shrink-0 flex items-center gap-1"
                title="Copy demo email"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedEmail && <span className="text-[10px] text-emerald-600 font-medium">{t('copied')}</span>}
              </button>
            </div>

            <div className="flex items-center justify-between text-[#49372C]">
              <span className="truncate pr-2">
                <strong className="text-[#49372C]">{t('password')}:</strong> Password123!
              </span>
              <button
                type="button"
                onClick={handleCopyPassword}
                className="p-1 hover:bg-[#E8D8C5] rounded text-[#49372C]/70 hover:text-[#49372C] transition-colors shrink-0 flex items-center gap-1"
                title="Copy demo password"
              >
                {copiedPassword ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedPassword && <span className="text-[10px] text-emerald-600 font-medium">{t('copied')}</span>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
