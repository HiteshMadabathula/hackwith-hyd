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

const COLORS = ['#059669', '#B65332', '#E8D8C5', '#49372C'];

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
      window.alert(t('stockUpdatedSuccess'));
    } catch (err) {
      window.alert(t('stockUpdateFailed'));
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
        return <Zap className="w-10 h-10 text-[#B65332]" />;
      case 'SUP-B':
        return <Power className="w-10 h-10 text-[#B65332]" />;
      case 'SUP-C':
        return <Cpu className="w-10 h-10 text-[#B65332]" />;
      default:
        return <Store className="w-10 h-10 text-[#49372C]" />;
    }
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-semibold text-[#49372C] hover:text-[#B65332] bg-white px-3.5 py-2 rounded-lg border border-[#E8D8C5] shadow-xs transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t('backToDirectory')}</span>
      </button>

      {/* A. Supplier Header */}
      <div className="bg-white p-6 rounded-2xl border border-[#E8D8C5] shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-[#49372C] text-white flex items-center justify-center shadow-md shrink-0 border border-[#49372C]">
            {getShopIconLarge(supplier.supplierId)}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-[#49372C] tracking-tight">{supplier.name}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isReliable ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {isReliable ? t('reliable') : t('delayRisk')}
              </span>
            </div>
            <p className="text-xs text-[#49372C]/70">{supplier.description}</p>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#49372C]/80 pt-1">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#49372C]/50" /> {t('industrialHub')} (ID: {supplier.supplierId})
              </span>
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-[#49372C]/50" /> {supplier.contactEmail}
              </span>
            </div>
          </div>
        </div>

        {/* Overall Score Badge */}
        <div className="flex items-center gap-4 bg-[#F7F1E9] p-4 rounded-xl border border-[#E8D8C5]">
          <div className="text-center">
            <span className="text-[10px] text-[#49372C]/50 uppercase font-semibold block">{t('qualityRating')}</span>
            <span className="text-lg font-bold text-[#49372C] flex items-center justify-center gap-1 mt-0.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> {supplier.metrics.qualityRating} / 5.0
            </span>
          </div>
          <div className="h-8 w-px bg-[#E8D8C5]"></div>
          <div className="text-center">
            <span className="text-[10px] text-[#49372C]/50 uppercase font-semibold block">{t('deliveryReliability')}</span>
            <span className="text-lg font-bold text-[#49372C] flex items-center justify-center gap-1 mt-0.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" /> {supplier.metrics.deliveryReliabilityPercent}%
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Products & Inventory (Manual Stock Update) + Location + Delivery Intelligence */}
        <div className="lg:col-span-2 space-y-6">
          {/* Products & Manual Stock Management */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8D8C5] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8D8C5]/50 pb-3">
              <h2 className="text-base font-bold text-[#49372C] flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#B65332]" /> {t('productsAndStock')}
              </h2>
              <span className="text-xs text-[#49372C]/60">{t('shopOwnersEditNote')}</span>
            </div>

            <div className="space-y-3">
              {supplier.products.map(prod => {
                const isEditing = editingStockProductId === prod.productId;
                const currentStockVal = stockInputValues[prod.productId] !== undefined ? stockInputValues[prod.productId] : prod.stockAvailable;

                return (
                  <div key={prod.productId} className="flex items-center justify-between p-3.5 bg-[#F7F1E9]/60 rounded-xl border border-[#E8D8C5]/60">
                    <div>
                      <div className="font-bold text-[#49372C] text-sm">{prod.name}</div>
                      <div className="text-xs text-[#49372C]/60">SKU: {prod.productId} • Category: {prod.category || 'Electrical'}</div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[11px] text-[#49372C]/50 block font-medium">{t('unitPrice')}</span>
                        <span className="text-sm font-semibold text-[#49372C]">${prod.priceUSD.toFixed(2)}</span>
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] text-[#49372C]/50 block font-medium">{t('stock')}</span>
                        {isEditing ? (
                          <input
                            type="number"
                            value={currentStockVal}
                            onChange={(e) => setStockInputValues({ ...stockInputValues, [prod.productId]: parseInt(e.target.value) || 0 })}
                            className="w-20 px-2 py-1 text-xs border border-[#B65332] rounded bg-white text-[#49372C] font-bold focus:outline-none"
                          />
                        ) : (
                          <span className={`text-sm font-bold ${prod.stockAvailable > 10 ? 'text-[#49372C]' : 'text-amber-600'}`}>
                            {prod.stockAvailable} units
                          </span>
                        )}
                      </div>

                      <div>
                        {isEditing ? (
                          <button
                            onClick={() => handleUpdateStock(prod.productId)}
                            className="p-2 bg-[#B65332] hover:bg-[#9E4528] text-white rounded-lg shadow-xs transition-colors cursor-pointer"
                            title="Save stock"
                          >
                            <Save className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingStockProductId(prod.productId);
                              setStockInputValues({ ...stockInputValues, [prod.productId]: prod.stockAvailable });
                            }}
                            className="p-2 bg-[#E8D8C5]/60 hover:bg-[#E8D8C5] text-[#49372C] rounded-lg transition-colors cursor-pointer"
                            title="Edit stock"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery & Reliability Intelligence */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8D8C5] shadow-xs space-y-4">
            <h2 className="text-base font-bold text-[#49372C] border-b border-[#E8D8C5]/50 pb-3">
              {t('deliveryReliabilityIntelligence')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-[#F7F1E9] rounded-xl border border-[#E8D8C5]">
                <span className="text-xs text-[#49372C]/60 font-medium">{t('deliverySpeed')}</span>
                <div className="text-xl font-bold text-[#49372C] mt-1">{supplier.metrics.deliverySpeedDays} Days avg</div>
                <p className="text-[11px] text-[#49372C]/50 mt-1">Consistent regional fulfillment speed</p>
              </div>

              <div className="p-4 bg-[#F7F1E9] rounded-xl border border-[#E8D8C5]">
                <span className="text-xs text-[#49372C]/60 font-medium">{t('qualityRating')}</span>
                <div className="text-xl font-bold text-[#49372C] mt-1">{supplier.metrics.qualityRating} / 5.0</div>
                <p className="text-[11px] text-[#49372C]/50 mt-1">Tested against ISO standards</p>
              </div>

              <div className="p-4 bg-[#F7F1E9] rounded-xl border border-[#E8D8C5]">
                <span className="text-xs text-[#49372C]/60 font-medium">{t('priceScore')}</span>
                <div className="text-xl font-bold text-[#49372C] mt-1">{supplier.metrics.priceScore} / 100</div>
                <p className="text-[11px] text-[#49372C]/50 mt-1">Competitive pricing tier</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: AI Supplier Analysis & Category Distribution */}
        <div className="space-y-6">
          {/* AI Supplier Analysis Card */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8D8C5] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#49372C] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#B65332]" /> {t('aiSupplierDeepDive')}
              </h2>
            </div>
            <p className="text-xs text-[#49372C]/70">{t('aiSupplierAnalysisDesc')}</p>

            {aiAnalysisResult ? (
              <div className="p-4 bg-[#F7F1E9] rounded-xl border border-[#E8D8C5] text-xs text-[#49372C] leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto">
                {aiAnalysisResult}
              </div>
            ) : (
              <button
                onClick={handleRunAiAnalysis}
                disabled={analyzing}
                className="w-full py-2.5 bg-[#B65332] hover:bg-[#9E4528] text-white rounded-xl text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {analyzing ? <span className="animate-spin">⏳</span> : <Sparkles className="w-4 h-4" />}
                <span>{t('runAiAnalysis')}</span>
              </button>
            )}
          </div>

          {/* Category Distribution Chart */}
          <div className="bg-white p-6 rounded-2xl border border-[#E8D8C5] shadow-xs space-y-4">
            <h2 className="text-base font-bold text-[#49372C]">{t('inventoryCategoryDistribution')}</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
