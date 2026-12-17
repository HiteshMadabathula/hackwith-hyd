import React, { useState } from 'react';
import { ArrowLeft, Building2, Star, Clock, ShieldCheck, Mail, MapPin, Sparkles, ShoppingCart, CheckCircle2, AlertTriangle, Edit2, Save, Zap, Power, Cpu, Store } from 'lucide-react';
import { Supplier, OrderRecord, apiClient } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface SupplierDetailViewProps {
  supplier: Supplier;
  orders: OrderRecord[];
  onBack: () => void;
  onStockUpdated: () => void;
}

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#3b82f6'];

export const SupplierDetailView: React.FC<SupplierDetailViewProps> = ({ supplier, orders, onBack, onStockUpdated }) => {
  const { t } = useLanguage();
  const [editingStockProductId, setEditingStockProductId] = useState<string | null>(null);
  const [stockInputValues, setStockInputValues] = useState<Record<string, number>>({});
  const [analyzing, setAnalyzing] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);

  const supplierOrders = orders.filter(o => o.supplierId === supplier.supplierId);
  const isReliable = supplier.metrics.deliveryReliabilityPercent >= 90;

  // Prepare Pie Chart data from supplier products categories
  const categoryMap: Record<string, number> = {};
  supplier.products.forEach(p => {
    const cat = p.category || 'General Electrical';
    categoryMap[cat] = (categoryMap[cat] || 0) + p.stockAvailable;
  });
  const pieData = Object.keys(categoryMap).map(cat => ({
    name: cat,
    value: categoryMap[cat],
  }));

  const handleUpdateStock = async (productId: string) => {
    const val = stockInputValues[productId];
    if (val === undefined) return;
    try {
      await apiClient.updateStock(supplier.supplierId, productId, val);
      setEditingStockProductId(null);
      onStockUpdated();
      window.alert('Stock quantity successfully updated.');
    } catch (err) {
      window.alert('Failed to update stock quantity.');
    }
  };

  const handleRunAiAnalysis = async () => {
    try {
      setAnalyzing(true);
      const prompt = `Provide a comprehensive AI supplier analysis for ${supplier.name} (${supplier.supplierId}). Analyze its strengths, weaknesses, risk factors, delivery reliability (${supplier.metrics.deliveryReliabilityPercent}%), quality rating (${supplier.metrics.qualityRating}), and suitability for urgent orders based on stored evidence.`;
      const res = await apiClient.sendChatMessage(prompt);
      setAiAnalysisResult(res.response);
    } catch (err) {
      console.error('AI analysis failed', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const getShopIconLarge = (supplierId: string) => {
    switch (supplierId) {
      case 'SUP-A':
        return <Zap className="w-10 h-10 text-emerald-400" />;
      case 'SUP-B':
        return <Power className="w-10 h-10 text-blue-400" />;
      case 'SUP-C':
        return <Cpu className="w-10 h-10 text-purple-400" />;
      default:
        return <Store className="w-10 h-10 text-gray-300" />;
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white px-3.5 py-2 rounded-lg border border-slate-200 shadow-xs transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t('backToDirectory')}</span>
      </button>

      {/* A. Supplier Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md shrink-0 border border-slate-800">
            {getShopIconLarge(supplier.supplierId)}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{supplier.name}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isReliable ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {isReliable ? t('reliable') : t('delayRisk')}
              </span>
            </div>
            <p className="text-xs text-slate-500">{supplier.description}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> Industrial Sector 4 Hub (ID: {supplier.supplierId})
              </span>
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> {supplier.contactEmail}
              </span>
            </div>
          </div>
        </div>

        {/* Overall Score Badge */}
        <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div className="text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('qualityRating')}</span>
            <span className="text-lg font-bold text-slate-900 flex items-center justify-center gap-1 mt-0.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> {supplier.metrics.qualityRating} / 5.0
            </span>
          </div>
          <div className="h-8 w-px bg-slate-200"></div>
          <div className="text-center">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">{t('deliveryReliability')}</span>
            <span className="text-lg font-bold text-slate-900 flex items-center justify-center gap-1 mt-0.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> {supplier.metrics.deliveryReliabilityPercent}%
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Products & Inventory (Manual Stock Update) + Location + Delivery Intelligence */}
        <div className="lg:col-span-2 space-y-6">
          {/* Products & Manual Stock Management */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600" /> Products & Manual Stock Management
              </h2>
              <span className="text-xs text-slate-500">Shop owners can edit stock quantities anytime</span>
            </div>

            <div className="space-y-3">
              {supplier.products.map(prod => {
                const isEditing = editingStockProductId === prod.productId;
                const currentStockVal = stockInputValues[prod.productId] !== undefined ? stockInputValues[prod.productId] : prod.stockAvailable;

                return (
                  <div key={prod.productId} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200/60">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">{prod.name}</h4>
                      <p className="text-xs text-slate-500">Category: {prod.category} • Price: <strong className="text-emerald-700">${prod.priceUSD.toFixed(2)}</strong> / {prod.unit}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-semibold">{t('currentStock')}</span>
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            value={currentStockVal}
                            onChange={(e) => setStockInputValues({ ...stockInputValues, [prod.productId]: Number(e.target.value) })}
                            className="w-20 bg-white border border-emerald-500 rounded px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none"
                          />
                        ) : (
                          <span className="text-sm font-bold text-slate-900">{prod.stockAvailable} {prod.unit}s</span>
                        )}
                      </div>

                      {isEditing ? (
                        <button
                          onClick={() => handleUpdateStock(prod.productId)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-medium flex items-center gap-1 shadow-xs cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" /> Save
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingStockProductId(prod.productId);
                            setStockInputValues({ ...stockInputValues, [prod.productId]: prod.stockAvailable });
                          }}
                          className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> {t('updateStock')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery Intelligence */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" /> {t('deliveryIntelligence')}
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <span className="text-xs text-slate-500 block">{t('avgDeliveryDays')}</span>
                <span className="text-xl font-bold text-slate-900 mt-1 block">{supplier.metrics.deliverySpeedDays} Days</span>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-center">
                <span className="text-xs text-emerald-700 block">{t('onTimePercentage')}</span>
                <span className="text-xl font-bold text-emerald-800 mt-1 block">{supplier.metrics.deliveryReliabilityPercent}%</span>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-center">
                <span className="text-xs text-amber-700 block">{t('delayedPercentage')}</span>
                <span className="text-xl font-bold text-amber-800 mt-1 block">{100 - supplier.metrics.deliveryReliabilityPercent}%</span>
              </div>
            </div>
          </div>

          {/* Purchase History & Reviews */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-slate-600" /> {t('purchaseHistoryReviews')} ({supplierOrders.length})
            </h2>
            {supplierOrders.length === 0 ? (
              <p className="text-xs text-slate-400">No purchase history recorded for this supplier.</p>
            ) : (
              <div className="space-y-3">
                {supplierOrders.map(ord => (
                  <div key={ord.orderId} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/60 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-800">{ord.orderId} — {ord.productName} ({ord.quantity} units)</div>
                      <p className="text-slate-500 mt-0.5">"{ord.notes}"</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-emerald-700 block">${ord.totalCostUSD.toFixed(2)}</span>
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold mt-1 ${
                        ord.status === 'completed' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {ord.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Location Intelligence, Product Pie Chart & AI Analysis */}
        <div className="space-y-6">
          {/* B. Location Intelligence */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-600" /> {t('locationIntelligence')}
            </h2>
            <div className="h-40 bg-slate-900 rounded-xl flex flex-col items-center justify-center p-4 text-center text-white relative overflow-hidden">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:16px_16px]"></div>
              <MapPin className="w-8 h-8 text-emerald-400 animate-bounce mb-2" />
              <p className="font-bold text-sm">Industrial Hub Sector 4</p>
              <p className="text-[11px] text-slate-300 mt-1">{t('demoLocationNote')}</p>
            </div>
          </div>

          {/* C. Product Intelligence - Pie Chart */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-indigo-600" /> {t('productIntelligence')}
            </h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={65}
                    innerRadius={30}
                    label
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* G. AI Supplier Analysis */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" /> {t('aiSupplierAnalysis')}
              </h2>
            </div>
            <p className="text-xs text-slate-500">Run an instant AI analysis using structured metrics and Hindsight memory.</p>

            <button
              onClick={handleRunAiAnalysis}
              disabled={analyzing}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{analyzing ? 'Analyzing Supplier...' : t('analyzeWithAI')}</span>
            </button>

            {aiAnalysisResult && (
              <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs text-slate-700 leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">
                {aiAnalysisResult}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
