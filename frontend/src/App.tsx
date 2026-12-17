import React, { useState, useEffect } from 'react';
import { NavTab } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { OverviewView } from './views/OverviewView';
import { AgentView } from './views/AgentView';
import { SuppliersView } from './views/SuppliersView';
import { OrdersView } from './views/OrdersView';
import { MemoryView } from './views/MemoryView';
import { LoginView } from './views/LoginView';
import { UserProfile, apiClient } from './services/api';
import { LoadingScreen } from './components/LoadingScreen';

export function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true); // default logged in for demo convenience
  const [appLoading, setAppLoading] = useState(true);

  const getInitialTab = (): NavTab => {
    const hash = window.location.hash.replace('#', '') as NavTab;
    const validTabs: NavTab[] = ['overview', 'agent', 'suppliers', 'orders', 'memory'];
    return validTabs.includes(hash) ? hash : 'overview';
  };

  const [currentTab, setCurrentTab] = useState<NavTab>(getInitialTab);
  const [agentInitialQuery, setAgentInitialQuery] = useState<string | undefined>(undefined);
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Hitesh Ram',
    email: 'hitesh.ram@vendorlens.ai',
    role: 'Procurement Director',
    avatarUrl: '',
    settings: {
      autoRestockAlerts: true,
      emailNotifications: true,
    },
  });

  useEffect(() => {
    apiClient.getProfile()
      .then(res => setProfile(res.profile))
      .catch(err => console.error('Failed to load profile', err))
      .finally(() => setAppLoading(false));
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') as NavTab;
      const validTabs: NavTab[] = ['overview', 'agent', 'suppliers', 'orders', 'memory'];
      if (validTabs.includes(hash) && hash !== currentTab) {
        setCurrentTab(hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    if (!window.location.hash) {
      window.location.hash = `#${currentTab}`;
    }

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentTab]);

  const handleSelectTab = (tab: NavTab) => {
    if (tab !== 'agent') setAgentInitialQuery(undefined);
    setCurrentTab(tab);
    window.location.hash = `#${tab}`;
  };

  const handleNavigateAgent = (query?: string) => {
    setAgentInitialQuery(query);
    handleSelectTab('agent');
  };

  const handleResetState = () => {
    setAgentInitialQuery(undefined);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const handleLoginSuccess = (email: string, name: string) => {
    setProfile(prev => ({ ...prev, email, name }));
    setIsAuthenticated(true);
  };

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  if (appLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col font-sans w-full max-w-full overflow-x-hidden p-6">
        <LoadingScreen message="Initializing VendorLens Intelligence Platform..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans w-full max-w-full overflow-x-hidden">
      <TopNav
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        onResetState={handleResetState}
        onLogout={handleLogout}
        profile={profile}
        onUpdateProfile={(updated) => setProfile(updated)}
        onNavigateAgent={handleNavigateAgent}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 box-border">
        {currentTab === 'overview' && (
          <OverviewView
            onNavigateAgent={handleNavigateAgent}
            onNavigateTab={handleSelectTab}
          />
        )}
        {currentTab === 'agent' && <AgentView initialQuery={agentInitialQuery} />}
        {currentTab === 'suppliers' && <SuppliersView />}
        {currentTab === 'orders' && <OrdersView />}
        {currentTab === 'memory' && <MemoryView />}
      </main>
    </div>
  );
}

export default App;
