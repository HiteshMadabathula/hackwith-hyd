import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckCircle2, ShieldCheck, ArrowRight, Package } from 'lucide-react';
import { VendorLensAIIcon } from './VendorLensAIIcon';
import { apiClient, Supplier, Product } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';
import { CustomDropdown, DropdownOption } from './CustomDropdown';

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
          setSelectedSupplierId(res.suppliers[1]?.supplierId || res.suppliers[0].supplierId); // Default Supplier B
          const defSup = res.suppliers[1] || res.suppliers[0];
          if (defSup && defSup.products.length > 0) {
            setSelectedProductId(defSup.products[0].productId);
          }
        }
      })
      .catch(err => console.error('Failed to load suppliers', err));
  }, []);

  const currentSupplier = suppliers.find(s => s.supplierId === selectedSupplierId);
  const currentProduct = currentSupplier?.products.find(p => p.productId === selectedProductId) || currentSupplier?.products[0];
  const estimatedCost = currentProduct ? currentProduct.priceUSD * quantity : 0;

  const supplierOptions: DropdownOption[] = suppliers.map(s => ({
    value: s.supplierId,
    label: s.name,
    subLabel: `ID: ${s.supplierId}`,
    badge: `${s.metrics.deliveryReliabilityPercent}% Reliable`
  }));

  const productOptions: DropdownOption[] = currentSupplier ? currentSupplier.products.map(p => ({
    value: p.productId,
    label: p.name,
    subLabel: `$${p.priceUSD.toFixed(2)} / ${p.unit} • Stock: ${p.stockAvailable}`
  })) : [];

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
    <div className="fixed inset-0 bg-[#49372C]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 border border-[#E8D8C5] shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E8D8C5]/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#B65332] text-white flex items-center justify-center font-bold shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#49372C]">{t('restockModalTitle')}</h3>
              <p className="text-xs text-[#49372C]/70">{t('restockModalSub')}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-[#49372C]/50 hover:text-[#49372C] rounded-lg cursor-pointer">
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
                <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('suppliers')}</label>
                <CustomDropdown
                  value={selectedSupplierId}
                  onChange={(newSupId) => {
                    setSelectedSupplierId(newSupId);
                    const sup = suppliers.find(s => s.supplierId === newSupId);
                    if (sup && sup.products.length > 0) {
                      setSelectedProductId(sup.products[0].productId);
                    }
                  }}
                  options={supplierOptions}
                  placeholder={t('suppliers')}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('selectProduct')}</label>
                <CustomDropdown
                  value={selectedProductId}
                  onChange={(newProdId) => setSelectedProductId(newProdId)}
                  options={productOptions}
                  placeholder={t('selectProduct')}
                />
              </div>
            </div>

            {/* Quantity & Estimated Cost */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center bg-[#F7F1E9] p-4 rounded-xl border border-[#E8D8C5]">
              <div>
                <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('requiredQuantity')}</label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full bg-white border border-[#E8D8C5] rounded-lg px-3 py-2 text-xs font-bold text-[#49372C] focus:outline-none focus:ring-2 focus:ring-[#B65332]/20"
                />
              </div>
              <div className="text-right">
                <span className="text-[11px] text-[#49372C]/70 block">{t('estimatedTotalCost')}</span>
                <span className="text-xl font-bold text-[#B65332]">${estimatedCost.toFixed(2)} USD</span>
              </div>
            </div>

            {/* AI Supplier Analysis button & results */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#49372C] flex items-center gap-1.5">
                  <VendorLensAIIcon className="w-4 h-4 text-[#B65332]" /> {t('aiSupplierAnalysis')}
                </span>
                <button
                  type="button"
                  onClick={handleRunAIAnalysis}
                  disabled={analyzing}
                  className="px-3 py-1.5 bg-[#49372C] hover:bg-[#392a21] text-white rounded-lg text-xs font-medium flex items-center gap-1.5 shadow-xs disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{analyzing ? t('analyzingGroqHindsight') : t('analyzeWithAI')}</span>
                </button>
              </div>

              {aiAnalysis && (
                <div className="p-3.5 bg-[#F7F1E9] border border-[#E8D8C5] rounded-xl text-xs text-[#49372C] max-h-48 overflow-y-auto leading-relaxed whitespace-pre-wrap">
                  {aiAnalysis}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E8D8C5]/50">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-[#E8D8C5] rounded-lg text-xs font-medium text-[#49372C] hover:bg-[#F7F1E9] cursor-pointer"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={handleConfirmOrder}
                disabled={submitting || !currentProduct}
                className="px-5 py-2.5 bg-[#B65332] hover:bg-[#9E4528] text-white rounded-lg text-xs font-semibold shadow-sm flex items-center gap-2 disabled:opacity-50 transition-colors cursor-pointer"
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
