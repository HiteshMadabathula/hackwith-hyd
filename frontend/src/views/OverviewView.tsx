import React, { useEffect, useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Building2, ShoppingCart, Award, Clock, ArrowUpRight, ShieldCheck, Sparkles } from 'lucide-react';
import { apiClient, Supplier, OrderRecord } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { NavTab } from '../components/Sidebar';
import { LoadingScreen } from '../components/LoadingScreen';
import { useLanguage } from '../i18n/LanguageContext';

interface OverviewViewProps {
  onNavigateAgent: (query?: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigateAgent, onNavigateTab }) => {
  const { language, t } = useLanguage();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [showOrdersPopover, setShowOrdersPopover] = useState(false);
  const [showReliabilityPopover, setShowReliabilityPopover] = useState(false);
  const [showMemoryPopover, setShowMemoryPopover] = useState(false);

  const ordersRef = useRef<HTMLDivElement>(null);
  const reliabilityRef = useRef<HTMLDivElement>(null);
  const memoryRef = useRef<HTMLDivElement>(null);

  const [ordersRect, setOrdersRect] = useState<DOMRect | null>(null);
  const [reliabilityRect, setReliabilityRect] = useState<DOMRect | null>(null);
  const [memoryRect, setMemoryRect] = useState<DOMRect | null>(null);

  const ordersTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reliabilityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const memoryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    Promise.all([apiClient.getSuppliers(), apiClient.getOrders()])
      .then(([supRes, ordRes]) => {
        setSuppliers(supRes.suppliers);
        setOrders(ordRes.orders);
      })
      .catch(err => console.error('Failed to load overview data', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingScreen message={t('loadingOverview')} />;
  }

  const avgReliability = suppliers.length > 0
    ? (suppliers.reduce((acc, s) => acc + s.metrics.deliveryReliabilityPercent, 0) / suppliers.length).toFixed(1)
    : '0';

  const chartData = suppliers.map(s => ({
    name: s.name.split(' ')[0],
    reliability: s.metrics.deliveryReliabilityPercent,
    quality: s.metrics.qualityRating * 20,
  }));

  const getScriptFontClass = () => {
    if (language === 'en') return 'font-script-en text-2xl font-bold';
    return 'text-xl font-bold';
  };

  // Orders Popover Handlers
  const handleOrdersEnter = () => {
    if (ordersTimeoutRef.current) {
      clearTimeout(ordersTimeoutRef.current);
      ordersTimeoutRef.current = null;
    }
    if (ordersRef.current) setOrdersRect(ordersRef.current.getBoundingClientRect());
    setShowOrdersPopover(true);
  };

  const handleOrdersLeave = () => {
    if (ordersTimeoutRef.current) clearTimeout(ordersTimeoutRef.current);
    ordersTimeoutRef.current = setTimeout(() => {
      setShowOrdersPopover(false);
    }, 200);
  };

  // Reliability Popover Handlers
  const handleReliabilityEnter = () => {
    if (reliabilityTimeoutRef.current) {
      clearTimeout(reliabilityTimeoutRef.current);
      reliabilityTimeoutRef.current = null;
    }
    if (reliabilityRef.current) setReliabilityRect(reliabilityRef.current.getBoundingClientRect());
    setShowReliabilityPopover(true);
  };

  const handleReliabilityLeave = () => {
    if (reliabilityTimeoutRef.current) clearTimeout(reliabilityTimeoutRef.current);
    reliabilityTimeoutRef.current = setTimeout(() => {
      setShowReliabilityPopover(false);
    }, 200);
  };

  // Memory Popover Handlers
  const handleMemoryEnter = () => {
    if (memoryTimeoutRef.current) {
      clearTimeout(memoryTimeoutRef.current);
      memoryTimeoutRef.current = null;
    }
    if (memoryRef.current) setMemoryRect(memoryRef.current.getBoundingClientRect());
    setShowMemoryPopover(true);
  };

  const handleMemoryLeave = () => {
    if (memoryTimeoutRef.current) clearTimeout(memoryTimeoutRef.current);
    memoryTimeoutRef.current = setTimeout(() => {
      setShowMemoryPopover(false);
    }, 200);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-[#E8D8C5] shadow-xs">
        <div>
          <h2 className={`text-xl font-bold text-[#49372C] ${language === 'en' ? 'font-script-en text-2xl' : ''}`}>{t('overviewTitle')}</h2>
          <p className="text-sm text-[#49372C]/70">{t('overviewSubtitle')}</p>
        </div>
        <button
          onClick={() => onNavigateAgent('Which supplier should I choose for 100 electrical switches? I need them urgently.')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#B65332] hover:bg-[#9E4528] text-white font-medium text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>{t('askAIAgent')}</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Suppliers Card — MUST REMAIN UNCHANGED */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onNavigateTab('suppliers')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onNavigateTab('suppliers');
            }
          }}
          className="bg-white p-5 rounded-xl border border-[#E8D8C5] shadow-xs cursor-pointer hover:-translate-y-0.5 hover:border-[#B65332] hover:shadow-md transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B65332]"
          title={t('clickToViewSuppliers')}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#49372C]/70 group-hover:text-[#49372C] transition-colors">{t('totalSuppliers')}</span>
            <div className="p-2 rounded-lg bg-[#E8D8C5]/40 text-[#B65332] group-hover:bg-[#B65332] group-hover:text-white transition-colors">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#49372C]">{suppliers.length}</span>
              <span className="text-xs text-emerald-600 font-semibold">{t('activeCatalog')}</span>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#49372C]/40 group-hover:text-[#49372C] transition-colors" />
          </div>
        </div>

        {/* Active Purchase Orders Card */}
        <div
          ref={ordersRef}
          role="region"
          aria-label="Active Purchase Orders Details"
          tabIndex={0}
          onMouseEnter={handleOrdersEnter}
          onMouseLeave={handleOrdersLeave}
          onFocus={handleOrdersEnter}
          onBlur={handleOrdersLeave}
          onClick={() => {
            if (ordersRef.current) setOrdersRect(ordersRef.current.getBoundingClientRect());
            setShowOrdersPopover(!showOrdersPopover);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (ordersRef.current) setOrdersRect(ordersRef.current.getBoundingClientRect());
              setShowOrdersPopover(!showOrdersPopover);
            } else if (e.key === 'Escape') {
              setShowOrdersPopover(false);
            }
          }}
          className="relative bg-white p-5 rounded-xl border border-[#E8D8C5] shadow-xs cursor-pointer hover:-translate-y-0.5 hover:border-[#B65332] hover:shadow-md transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B65332]"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#49372C]/70 group-hover:text-[#49372C] transition-colors">{t('activeOrders')}</span>
            <div className="p-2 rounded-lg bg-[#E8D8C5]/40 text-[#B65332] group-hover:bg-[#B65332] group-hover:text-white transition-colors">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#49372C]">{orders.length}</span>
              <span className="text-xs text-[#49372C]/60">{t('trackedInSystem')}</span>
            </div>
          </div>
        </div>

        {/* Average Delivery Reliability Card */}
        <div
          ref={reliabilityRef}
          role="region"
          aria-label="Average Delivery Reliability Breakdown"
          tabIndex={0}
          onMouseEnter={handleReliabilityEnter}
          onMouseLeave={handleReliabilityLeave}
          onFocus={handleReliabilityEnter}
          onBlur={handleReliabilityLeave}
          onClick={() => {
            if (reliabilityRef.current) setReliabilityRect(reliabilityRef.current.getBoundingClientRect());
            setShowReliabilityPopover(!showReliabilityPopover);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (reliabilityRef.current) setReliabilityRect(reliabilityRef.current.getBoundingClientRect());
              setShowReliabilityPopover(!showReliabilityPopover);
            } else if (e.key === 'Escape') {
              setShowReliabilityPopover(false);
            }
          }}
          className="relative bg-white p-5 rounded-xl border border-[#E8D8C5] shadow-xs cursor-pointer hover:-translate-y-0.5 hover:border-[#B65332] hover:shadow-md transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B65332]"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#49372C]/70 group-hover:text-[#49372C] transition-colors">{t('avgReliability')}</span>
            <div className="p-2 rounded-lg bg-[#E8D8C5]/40 text-[#B65332] group-hover:bg-[#B65332] group-hover:text-white transition-colors">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#49372C]">{avgReliability}%</span>
              <span className="text-xs text-emerald-600 font-semibold">{t('thisMonthPlus')}</span>
            </div>
          </div>
        </div>

        {/* Memory Banks Card */}
        <div
          ref={memoryRef}
          role="region"
          aria-label="Memory Banks Information"
          tabIndex={0}
          onMouseEnter={handleMemoryEnter}
          onMouseLeave={handleMemoryLeave}
          onFocus={handleMemoryEnter}
          onBlur={handleMemoryLeave}
          onClick={() => {
            if (memoryRef.current) setMemoryRect(memoryRef.current.getBoundingClientRect());
            setShowMemoryPopover(!showMemoryPopover);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (memoryRef.current) setMemoryRect(memoryRef.current.getBoundingClientRect());
              setShowMemoryPopover(!showMemoryPopover);
            } else if (e.key === 'Escape') {
              setShowMemoryPopover(false);
            }
          }}
          className="relative bg-white p-5 rounded-xl border border-[#E8D8C5] shadow-xs cursor-pointer hover:-translate-y-0.5 hover:border-[#B65332] hover:shadow-md transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B65332]"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[#49372C]/70 group-hover:text-[#49372C] transition-colors">{t('memoryBanks')}</span>
            <div className="p-2 rounded-lg bg-[#E8D8C5]/40 text-[#B65332] group-hover:bg-[#B65332] group-hover:text-white transition-colors">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-[#49372C]">3+</span>
              <span className="text-xs text-emerald-600 font-semibold">{t('activeContexts')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Portaled Popovers rendered directly to document.body with robust enter/leave handlers */}
      {showOrdersPopover && ordersRect && ReactDOM.createPortal(
        <div
          onMouseEnter={handleOrdersEnter}
          onMouseLeave={handleOrdersLeave}
          style={{
            position: 'fixed',
            top: ordersRect.bottom + 8 > window.innerHeight - 300 ? ordersRect.top - 280 : ordersRect.bottom + 8,
            left: Math.max(16, Math.min(ordersRect.left, window.innerWidth - 340)),
            width: '320px',
            zIndex: 999999,
          }}
          className="bg-white rounded-xl shadow-2xl border border-[#E8D8C5] p-4 text-left animate-in fade-in zoom-in-95 duration-150 font-sans"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E8D8C5]/50">
            <span className="text-xs font-bold text-[#49372C] uppercase tracking-wider">{t('activeOrders')} ({orders.length})</span>
            <span className="text-[10px] bg-[#E8D8C5]/50 text-[#B65332] font-semibold px-2 py-0.5 rounded-full">Live Feed</span>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {orders.slice(0, 4).map(ord => (
              <div key={ord.orderId} className="p-2.5 rounded-lg bg-[#F7F1E9] border border-[#E8D8C5] text-xs space-y-1">
                <div className="flex items-center justify-between font-semibold text-[#49372C]">
                  <span>{ord.orderId} — {ord.supplierName}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    ord.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>{ord.status}</span>
                </div>
                <div className="text-[#49372C]/70 flex justify-between">
                  <span>{ord.productName} (Qty: {ord.quantity})</span>
                  <span className="font-semibold text-[#49372C]">${ord.totalCostUSD.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-[#49372C]/50 mt-2.5 text-center">Hover or tap outside to dismiss</p>
        </div>,
        document.body
      )}

      {showReliabilityPopover && reliabilityRect && ReactDOM.createPortal(
        <div
          onMouseEnter={handleReliabilityEnter}
          onMouseLeave={handleReliabilityLeave}
          style={{
            position: 'fixed',
            top: reliabilityRect.bottom + 8 > window.innerHeight - 300 ? reliabilityRect.top - 280 : reliabilityRect.bottom + 8,
            left: Math.max(16, Math.min(reliabilityRect.left, window.innerWidth - 340)),
            width: '320px',
            zIndex: 999999,
          }}
          className="bg-white rounded-xl shadow-2xl border border-[#E8D8C5] p-4 text-left animate-in fade-in zoom-in-95 duration-150 font-sans"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E8D8C5]/50">
            <span className="text-xs font-bold text-[#49372C] uppercase tracking-wider">{t('avgReliability')} Breakdown</span>
            <span className="text-[10px] bg-[#E8D8C5]/50 text-[#B65332] font-semibold px-2 py-0.5 rounded-full">{suppliers.length} Suppliers</span>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {suppliers.map(sup => (
              <div key={sup.supplierId} className="p-2.5 rounded-lg bg-[#F7F1E9] border border-[#E8D8C5] text-xs space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-[#49372C]">
                  <span>{sup.name}</span>
                  <span className="text-[#B65332] font-bold">{sup.metrics.deliveryReliabilityPercent}%</span>
                </div>
                <div className="w-full bg-[#E8D8C5] rounded-full h-1.5 overflow-hidden">
                  <div className="bg-[#B65332] h-1.5 rounded-full" style={{ width: `${sup.metrics.deliveryReliabilityPercent}%` }}></div>
                </div>
                <div className="text-[11px] text-[#49372C]/70 flex justify-between">
                  <span>Quality: {sup.metrics.qualityRating} / 5.0</span>
                  <span>Lead time: {sup.metrics.deliverySpeedDays}d</span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-[#49372C]/50 mt-2.5 text-center">Hover or tap outside to dismiss</p>
        </div>,
        document.body
      )}

      {showMemoryPopover && memoryRect && ReactDOM.createPortal(
        <div
          onMouseEnter={handleMemoryEnter}
          onMouseLeave={handleMemoryLeave}
          style={{
            position: 'fixed',
            top: memoryRect.bottom + 8 > window.innerHeight - 300 ? memoryRect.top - 280 : memoryRect.bottom + 8,
            left: Math.max(16, Math.min(memoryRect.left, window.innerWidth - 340)),
            width: '320px',
            zIndex: 999999,
          }}
          className="bg-white rounded-xl shadow-2xl border border-[#E8D8C5] p-4 text-left animate-in fade-in zoom-in-95 duration-150 font-sans"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#E8D8C5]/50">
            <span className="text-xs font-bold text-[#49372C] uppercase tracking-wider">{t('memoryIntelligence')}</span>
            <span className="text-[10px] bg-[#E8D8C5]/50 text-[#B65332] font-semibold px-2 py-0.5 rounded-full">Active Sync</span>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            <div className="p-2.5 rounded-lg bg-[#F7F1E9] border border-[#E8D8C5] text-xs space-y-1">
              <div className="font-semibold text-[#49372C]">Supplier Strategy & Preference</div>
              <p className="text-[#49372C]/70 text-[11px]">Supplier A prioritized for urgent electrical orders due to 98.5% historical reliability.</p>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F7F1E9] border border-[#E8D8C5] text-xs space-y-1">
              <div className="font-semibold text-[#49372C]">Cost Optimization Engine</div>
              <p className="text-[#49372C]/70 text-[11px]">Bulk discounting rules stored for circuit breakers and switches across regional nodes.</p>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F7F1E9] border border-[#E8D8C5] text-xs space-y-1">
              <div className="font-semibold text-[#49372C]">Hindsight Feedback Context</div>
              <p className="text-[#49372C]/70 text-[11px]">Automated vendor evaluation logs integrated with Groq agent reasoning loops.</p>
            </div>
          </div>
          <p className="text-[10px] text-[#49372C]/50 mt-2.5 text-center">Hover or tap outside to dismiss</p>
        </div>,
        document.body
      )}

      {/* Charts & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-[#E8D8C5] shadow-xs">
          <h3 className="text-base font-bold text-[#49372C] mb-4">{t('reliabilityQualityComparison')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8D8C5" />
                <XAxis dataKey="name" stroke="#49372C" fontSize={12} />
                <YAxis stroke="#49372C" fontSize={12} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="reliability" name={t('reliabilityPercent')} fill="#B65332" radius={[4, 4, 0, 0]} />
                <Bar dataKey="quality" name={t('qualityScoreX20')} fill="#D4C2AB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-[#E8D8C5] shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#49372C] mb-2">{t('recommendedScenarios')}</h3>
            <p className="text-xs text-[#49372C]/70 mb-4">{t('recommendedScenariosDesc')}</p>

            <div className="space-y-3">
              <button
                onClick={() => onNavigateAgent('Which supplier should I choose for 100 electrical switches? I need them urgently.')}
                className="w-full text-left p-3 rounded-lg border border-[#E8D8C5] hover:border-[#B65332] hover:bg-[#F7F1E9]/50 transition-all text-xs group cursor-pointer"
              >
                <div className="font-semibold text-[#49372C] group-hover:text-[#B65332] flex items-center justify-between">
                  <span>{t('urgentSwitchesScenario')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#49372C]/40 group-hover:text-[#B65332]" />
                </div>
                <p className="text-[#49372C]/60 mt-1">{t('urgentSwitchesDesc')}</p>
              </button>

              <button
                onClick={() => onNavigateAgent('Compare circuit breakers across all suppliers and recommend the best value.')}
                className="w-full text-left p-3 rounded-lg border border-[#E8D8C5] hover:border-[#B65332] hover:bg-[#F7F1E9]/50 transition-all text-xs group cursor-pointer"
              >
                <div className="font-semibold text-[#49372C] group-hover:text-[#B65332] flex items-center justify-between">
                  <span>{t('circuitBreakerScenario')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#49372C]/40 group-hover:text-[#B65332]" />
                </div>
                <p className="text-[#49372C]/60 mt-1">{t('circuitBreakerDesc')}</p>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#E8D8C5]/50">
            <div className="flex items-center gap-2 text-xs text-[#49372C]/70">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>{t('memoryActiveSyncing')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-xl border border-[#E8D8C5] shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8D8C5] flex items-center justify-between bg-[#F7F1E9]/50">
          <h3 className="text-base font-bold text-[#49372C]">{t('recentActivityHistory')}</h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-[#E8D8C5]/50 text-[#49372C] rounded-md">
            {orders.length} {t('ordersLogged')}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#E8D8C5]/30 border-b border-[#E8D8C5] text-[#49372C] font-semibold text-xs">
                <th className="px-6 py-3">{t('orderId')}</th>
                <th className="px-6 py-3">{t('supplier')}</th>
                <th className="px-6 py-3">{t('product')}</th>
                <th className="px-6 py-3">{t('quantity')}</th>
                <th className="px-6 py-3">{t('totalCost')}</th>
                <th className="px-6 py-3">{t('status')}</th>
                <th className="px-6 py-3">{t('notes')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8D8C5]/50 text-[#49372C]/90">
              {orders.map(order => (
                <tr key={order.orderId} className="hover:bg-[#F7F1E9]/60 transition-colors">
                  <td className="px-6 py-3.5 font-medium text-[#49372C]">{order.orderId}</td>
                  <td className="px-6 py-3.5">{order.supplierName}</td>
                  <td className="px-6 py-3.5">{order.productName}</td>
                  <td className="px-6 py-3.5">{order.quantity}</td>
                  <td className="px-6 py-3.5 font-medium">${order.totalCostUSD.toFixed(2)}</td>
                  <td className="px-6 py-3.5">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      order.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : order.status === 'delayed'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-xs text-[#49372C]/60 max-w-xs truncate">{order.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
