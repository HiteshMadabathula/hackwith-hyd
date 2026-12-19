import React, { useEffect, useState } from 'react';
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
  const { t } = useLanguage();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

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
    quality: s.metrics.qualityRating * 20, // normalized to 100
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t('overviewTitle')}</h2>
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
        {/* Total Suppliers Card (Clickable) */}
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
          className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs cursor-pointer hover:border-black hover:shadow-md transition-all group"
          title={t('clickToViewSuppliers')}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 group-hover:text-black transition-colors">{t('totalSuppliers')}</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 group-hover:bg-black group-hover:text-white transition-colors">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">{suppliers.length}</span>
              <span className="text-xs text-emerald-600 font-semibold">{t('activeCatalog')}</span>
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-black transition-colors" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">{t('activeOrders')}</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
              <ShoppingCart className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{orders.length}</span>
            <span className="text-xs text-slate-500">{t('trackedInSystem')}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">{t('avgReliability')}</span>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{avgReliability}%</span>
            <span className="text-xs text-emerald-600 font-semibold">{t('thisMonthPlus')}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">{t('memoryBanks')}</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">3+</span>
            <span className="text-xs text-purple-600 font-semibold">{t('activeContexts')}</span>
          </div>
        </div>
      </div>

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

