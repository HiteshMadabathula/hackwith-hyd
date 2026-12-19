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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className={`text-xl font-bold text-slate-900 ${language === 'en' ? 'font-script-en text-2xl' : ''}`}>{t('overviewTitle')}</h2>
          <p className="text-sm text-slate-500">{t('overviewSubtitle')}</p>
        </div>
        <button
          onClick={() => onNavigateAgent('Which supplier should I choose for 100 electrical switches? I need them urgently.')}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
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
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs cursor-pointer hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-md transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          title={t('clickToViewSuppliers')}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 group-hover:text-slate-900 transition-colors">{t('totalSuppliers')}</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">{suppliers.length}</span>
              <span className="text-xs text-emerald-600 font-semibold">{t('activeCatalog')}</span>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 transition-colors" />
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
          className="relative bg-white p-5 rounded-xl border border-slate-200 shadow-xs cursor-pointer hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-md transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 group-hover:text-slate-900 transition-colors">{t('activeOrders')}</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">{orders.length}</span>
              <span className="text-xs text-slate-500">{t('trackedInSystem')}</span>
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
          className="relative bg-white p-5 rounded-xl border border-slate-200 shadow-xs cursor-pointer hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-md transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 group-hover:text-slate-900 transition-colors">{t('avgReliability')}</span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">{avgReliability}%</span>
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
          className="relative bg-white p-5 rounded-xl border border-slate-200 shadow-xs cursor-pointer hover:-translate-y-0.5 hover:border-slate-400 hover:shadow-md transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 group-hover:text-slate-900 transition-colors">{t('memoryBanks')}</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">3+</span>
              <span className="text-xs text-purple-600 font-semibold">{t('activeContexts')}</span>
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
          className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 text-left animate-in fade-in zoom-in-95 duration-150 font-sans"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">{t('activeOrders')} ({orders.length})</span>
            <span className="text-[10px] bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded-full">Live Feed</span>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {orders.slice(0, 4).map(ord => (
              <div key={ord.orderId} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs space-y-1">
                <div className="flex items-center justify-between font-semibold text-slate-800">
                  <span>{ord.orderId} — {ord.supplierName}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    ord.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>{ord.status}</span>
                </div>
                <div className="text-slate-500 flex justify-between">
                  <span>{ord.productName} (Qty: {ord.quantity})</span>
                  <span className="font-semibold text-slate-700">${ord.totalCostUSD.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 mt-2.5 text-center">Hover or tap outside to dismiss</p>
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
          className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 text-left animate-in fade-in zoom-in-95 duration-150 font-sans"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">{t('avgReliability')} Breakdown</span>
            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-full">{suppliers.length} Suppliers</span>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {suppliers.map(sup => (
              <div key={sup.supplierId} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-slate-800">
                  <span>{sup.name}</span>
                  <span className="text-indigo-700 font-bold">{sup.metrics.deliveryReliabilityPercent}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-indigo-600 h-1.5 rounded-full" style={{ width: `${sup.metrics.deliveryReliabilityPercent}%` }}></div>
                </div>
                <div className="text-[11px] text-slate-500 flex justify-between">
                  <span>Quality: {sup.metrics.qualityRating} / 5.0</span>
                  <span>Lead time: {sup.metrics.deliverySpeedDays}d</span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 mt-2.5 text-center">Hover or tap outside to dismiss</p>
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
          className="bg-white rounded-xl shadow-2xl border border-slate-200 p-4 text-left animate-in fade-in zoom-in-95 duration-150 font-sans"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">{t('memoryIntelligence')}</span>
            <span className="text-[10px] bg-purple-50 text-purple-700 font-semibold px-2 py-0.5 rounded-full">Active Sync</span>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs space-y-1">
              <div className="font-semibold text-slate-800">Supplier Strategy & Preference</div>
              <p className="text-slate-600 text-[11px]">Supplier A prioritized for urgent electrical orders due to 98.5% historical reliability.</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs space-y-1">
              <div className="font-semibold text-slate-800">Cost Optimization Engine</div>
              <p className="text-slate-600 text-[11px]">Bulk discounting rules stored for circuit breakers and switches across regional nodes.</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs space-y-1">
              <div className="font-semibold text-slate-800">Hindsight Feedback Context</div>
              <p className="text-slate-600 text-[11px]">Automated vendor evaluation logs integrated with Groq agent reasoning loops.</p>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 mt-2.5 text-center">Hover or tap outside to dismiss</p>
        </div>,
        document.body
      )}

      {/* Charts & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 mb-4">{t('reliabilityQualityComparison')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="reliability" name={t('reliabilityPercent')} fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="quality" name={t('qualityScoreX20')} fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-2">{t('recommendedScenarios')}</h3>
            <p className="text-xs text-slate-500 mb-4">{t('recommendedScenariosDesc')}</p>

            <div className="space-y-3">
              <button
                onClick={() => onNavigateAgent('Which supplier should I choose for 100 electrical switches? I need them urgently.')}
                className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-xs group cursor-pointer"
              >
                <div className="font-semibold text-slate-800 group-hover:text-emerald-700 flex items-center justify-between">
                  <span>{t('urgentSwitchesScenario')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600" />
                </div>
                <p className="text-slate-500 mt-1">{t('urgentSwitchesDesc')}</p>
              </button>

              <button
                onClick={() => onNavigateAgent('Compare circuit breakers across all suppliers and recommend the best value.')}
                className="w-full text-left p-3 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 transition-all text-xs group cursor-pointer"
              >
                <div className="font-semibold text-slate-800 group-hover:text-emerald-700 flex items-center justify-between">
                  <span>{t('circuitBreakerScenario')}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600" />
                </div>
                <p className="text-slate-500 mt-1">{t('circuitBreakerDesc')}</p>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>{t('memoryActiveSyncing')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">{t('recentActivityHistory')}</h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md">
            {orders.length} {t('ordersLogged')}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-xs">
                <th className="px-6 py-3">{t('orderId')}</th>
                <th className="px-6 py-3">{t('supplier')}</th>
                <th className="px-6 py-3">{t('product')}</th>
                <th className="px-6 py-3">{t('quantity')}</th>
                <th className="px-6 py-3">{t('totalCost')}</th>
                <th className="px-6 py-3">{t('status')}</th>
                <th className="px-6 py-3">{t('notes')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {orders.map(order => (
                <tr key={order.orderId} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-6 py-3.5 font-medium text-slate-900">{order.orderId}</td>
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
                  <td className="px-6 py-3.5 text-xs text-slate-500 max-w-xs truncate">{order.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
