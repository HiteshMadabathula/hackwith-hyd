import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckCircle2, ShieldCheck, ArrowRight, Package } from 'lucide-react';
import { VendorLensAIIcon } from './VendorLensAIIcon';
import { apiClient, Supplier, Product } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

interface RestockModalProps {
  onClose: () => void;
  onOrderCreated: () => void;
}

export const RestockModal: React.FC<RestockModalProps> = ({ onClose, onOrderCreated }) => {
  const { t } = useLanguage();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(100);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    apiClient.getSuppliers()
      .then(res => {
        setSuppliers(res.suppliers);
        if (res.suppliers.length > 0) {
          setSelectedSupplierId(res.suppliers[1].supplierId); // Default Supplier B
          if (res.suppliers[1].products.length > 0) {
            setSelectedProductId(res.suppliers[1].products[0].productId);
          }
        }
      })
      .catch(err => console.error('Failed to load suppliers', err));
  }, []);

  const currentSupplier = suppliers.find(s => s.supplierId === selectedSupplierId);
  const currentProduct = currentSupplier?.products.find(p => p.productId === selectedProductId) || currentSupplier?.products[0];
  const estimatedCost = currentProduct ? currentProduct.priceUSD * quantity : 0;

  const handleRunAIAnalysis = async () => {
    if (!currentProduct) return;
    try {
      setAnalyzing(true);
      const prompt = `Which supplier should I choose for ${quantity} units of ${currentProduct.name} urgently? Compare suppliers and recommend the best one.`;
      const res = await apiClient.sendChatMessage(prompt);
      setAiAnalysis(res.response);
    } catch (err) {
      console.error('AI analysis failed', err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleConfirmOrder = async () => {
    if (!currentProduct || !currentSupplier) return;
    try {
      setSubmitting(true);
      const res = await apiClient.approveRestock({
        productId: currentProduct.productId,
        productName: currentProduct.name,
        supplierId: currentSupplier.supplierId,
        quantity: Number(quantity),
      });
      setSuccessMessage(res.message);
      setTimeout(() => {
        onOrderCreated();
        onClose();
      }, 1500);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create purchase order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 border border-slate-200 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">{t('restockModalTitle')}</h3>
              <p className="text-xs text-slate-500">{t('restockModalSub')}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {successMessage ? (
          <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h4 className="font-bold text-emerald-900 text-base">{t('success')}</h4>
            <p className="text-xs text-emerald-700">{successMessage}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Step 1: Select Supplier & Product */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t('suppliers')}</label>
                <select
                  value={selectedSupplierId}
                  onChange={(e) => {
                    setSelectedSupplierId(e.target.value);
                    const sup = suppliers.find(s => s.supplierId === e.target.value);
                    if (sup && sup.products.length > 0) {
                      setSelectedProductId(sup.products[0].productId);
                    }
                  }}
                  className="w-full bg-white border border-slate-200 hover:border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all shadow-xs cursor-pointer"
                >
                  {suppliers.map(s => (
                    <option key={s.supplierId} value={s.supplierId}>
                      {s.name} (Reliability: {s.metrics.deliveryReliabilityPercent}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t('selectProduct')}</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full bg-white border border-slate-200 hover:border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all shadow-xs cursor-pointer"
                >
                  {currentSupplier?.products.map(p => (
                    <option key={p.productId} value={p.productId}>
                      {p.name} (${p.priceUSD.toFixed(2)} / {p.unit}) — Current Stock: {p.stockAvailable}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quantity & Estimated Cost */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">{t('requiredQuantity')}</label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-500 block">{t('estimatedTotalCost')}</span>
                <span className="text-xl font-bold text-emerald-700">${estimatedCost.toFixed(2)} USD</span>
              </div>
            </div>

            {/* AI Supplier Analysis button & results */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <VendorLensAIIcon className="w-4 h-4 text-emerald-600" /> {t('aiSupplierAnalysis')}
                </span>
                <button
                  onClick={handleRunAIAnalysis}
                  disabled={analyzing}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-xs disabled:opacity-50 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{analyzing ? t('analyzingGroqHindsight') : t('analyzeWithAI')}</span>
                </button>
              </div>

              {aiAnalysis && (
                <div className="p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-xl text-xs text-slate-700 max-h-48 overflow-y-auto leading-relaxed whitespace-pre-wrap">
                  {aiAnalysis}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmOrder}
                disabled={submitting || !currentProduct}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm flex items-center gap-2 disabled:opacity-50 transition-colors"
              >
                <span>{submitting ? t('creatingPO') : t('confirmAndCreatePO')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
