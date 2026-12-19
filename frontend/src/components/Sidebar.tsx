import React from 'react';
import { LayoutDashboard, Bot, Building2, History, Brain, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export type NavTab = 'overview' | 'agent' | 'suppliers' | 'orders' | 'memory';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab }) => {
  const { t } = useLanguage();

  const navItems: { id: NavTab; labelKey: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', labelKey: 'overview', icon: LayoutDashboard },
    { id: 'agent', labelKey: 'aiAgent', icon: Bot },
    { id: 'suppliers', labelKey: 'suppliers', icon: Building2 },
    { id: 'orders', labelKey: 'purchaseHistory', icon: History },
    { id: 'memory', labelKey: 'memoryIntelligence', icon: Brain },
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 shrink-0 h-screen sticky top-0 z-30">
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold shadow-sm">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-bold text-white text-lg tracking-tight">VendorLens</h1>
          <p className="text-xs text-slate-400">{t('aiProcurementIntelligence')}</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
              <span>{t(item.labelKey)}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/70 rounded-lg p-3 text-xs space-y-1.5 border border-slate-700/50">
          <div className="flex items-center justify-between font-medium text-slate-200">
            <span>{t('hackathonMVP')}</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          </div>
          <p className="text-slate-400">{t('groqHindsightNote')}</p>
        </div>
      </div>
    </aside>
  );
};
