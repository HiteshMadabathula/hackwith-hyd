import React, { useEffect, useState } from 'react';
import { History, Plus, CheckCircle2, AlertCircle, X, ShoppingCart, Building2 } from 'lucide-react';
import { apiClient, OrderRecord, Supplier } from '../services/api';
import { LoadingScreen } from '../components/LoadingScreen';
import { useLanguage } from '../i18n/LanguageContext';
import { CustomDropdown, DropdownOption } from '../components/CustomDropdown';

export const OrdersView: React.FC = () => {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [supplierId, setSupplierId] = useState('SUP-A');
  const [productName, setProductName] = useState('Electrical Switch 10A');
  const [quantity, setQuantity] = useState(100);
  const [totalCostUSD, setTotalCostUSD] = useState(150);
  const [status, setStatus] = useState<'completed' | 'delayed' | 'defective' | 'pending'>('completed');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = () => {
    Promise.all([apiClient.getOrders(), apiClient.getSuppliers()])
      .then(([ordRes, supRes]) => {
        setOrders(ordRes.orders);
        setSuppliers(supRes.suppliers);
      })
      .catch(err => console.error('Failed to load orders', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmitExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) {
      setErrorMessage(t('missingNotesError'));
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage(null);
      const res = await apiClient.recordExperience({
        supplierId,
        productName,
        quantity: Number(quantity),
        totalCostUSD: Number(totalCostUSD),
        status,
        notes,
      });

      setSuccessMessage(`${t('recordSuccessMsg')} (Order ID: ${res.orderRecorded?.orderId})`);
      setShowModal(false);
      setNotes('');
      loadData();
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Failed to record experience.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingScreen message={t('loadingHistory')} />;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-[#E8D8C5] shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#49372C]">{t('purchaseHistoryTitle')}</h2>
          <p className="text-sm text-[#49372C]/70">{t('purchaseHistorySubtitle')}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#B65332] hover:bg-[#9E4528] text-white font-medium text-sm rounded-lg shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t('recordSupplierExperience')}</span>
        </button>
      </div>

      {successMessage && (
        <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-[#E8D8C5] shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8D8C5] flex items-center justify-between bg-[#F7F1E9]/50">
          <h3 className="text-base font-bold text-[#49372C]">{t('allPurchaseOrders')}</h3>
          <span className="text-xs font-semibold px-2.5 py-1 bg-[#E8D8C5]/50 text-[#49372C] rounded-md">
            {orders.length} {t('records')}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-[#E8D8C5]/30 border-b border-[#E8D8C5] text-[#49372C] font-semibold text-xs">
                <th className="px-6 py-3">{t('orderId')}</th>
                <th className="px-6 py-3">{t('supplierId')}</th>
                <th className="px-6 py-3">{t('supplier')}</th>
                <th className="px-6 py-3">{t('product')}</th>
                <th className="px-6 py-3">{t('quantity')}</th>
                <th className="px-6 py-3">{t('totalCost')}</th>
                <th className="px-6 py-3">{t('date')}</th>
                <th className="px-6 py-3">{t('status')}</th>
                <th className="px-6 py-3">{t('notesObservation')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8D8C5]/50 text-[#49372C]/90">
              {orders.map(order => (
                <tr key={order.orderId} className="hover:bg-[#F7F1E9]/60 transition-colors">
                  <td className="px-6 py-3.5 font-medium text-[#49372C]">{order.orderId}</td>
                  <td className="px-6 py-3.5 font-mono text-xs text-[#49372C]/60">{order.supplierId}</td>
                  <td className="px-6 py-3.5 font-medium">{order.supplierName}</td>
                  <td className="px-6 py-3.5">{order.productName}</td>
                  <td className="px-6 py-3.5">{order.quantity}</td>
                  <td className="px-6 py-3.5 font-medium">${order.totalCostUSD.toFixed(2)}</td>
                  <td className="px-6 py-3.5 text-xs text-[#49372C]/60">{order.orderedAt}</td>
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
                  <td className="px-6 py-3.5 text-xs text-[#49372C]/70 max-w-sm">{order.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Experience Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-[#49372C]/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-[#E8D8C5] shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#E8D8C5]/50 pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#49372C]">{t('recordModalTitle')}</h3>
                <p className="text-xs text-[#49372C]/70">{t('recordModalSub')}</p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-[#49372C]/50 hover:text-[#49372C] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMessage && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmitExperience} className="space-y-4">
              {(() => {
                const supplierOptions: DropdownOption[] = suppliers.map(s => ({
                  value: s.supplierId,
                  label: s.name,
                  subLabel: `ID: ${s.supplierId}`,
                }));
                const statusOptions: DropdownOption[] = [
                  { value: 'completed', label: t('outcomeCompleted') },
                  { value: 'delayed', label: t('outcomeDelayed') },
                  { value: 'defective', label: t('outcomeDefective') },
                  { value: 'pending', label: t('outcomePending') },
                ];
                return (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('supplier')}</label>
                      <CustomDropdown
                        value={supplierId}
                        onChange={(val) => setSupplierId(val)}
                        options={supplierOptions}
                        placeholder={t('supplier')}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('product')}</label>
                        <input
                          type="text"
                          value={productName}
                          onChange={(e) => setProductName(e.target.value)}
                          required
                          className="w-full bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-lg px-3 py-2 text-sm text-[#49372C] focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('quantity')}</label>
                        <input
                          type="number"
                          value={quantity}
                          onChange={(e) => setQuantity(Number(e.target.value))}
                          min={1}
                          required
                          className="w-full bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-lg px-3 py-2 text-sm text-[#49372C] focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('totalCost')} (USD)</label>
                        <input
                          type="number"
                          value={totalCostUSD}
                          onChange={(e) => setTotalCostUSD(Number(e.target.value))}
                          min={0}
                          step={0.01}
                          required
                          className="w-full bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-lg px-3 py-2 text-sm text-[#49372C] focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('outcomeStatus')}</label>
                        <CustomDropdown
                          value={status}
                          onChange={(val) => setStatus(val as any)}
                          options={statusOptions}
                          placeholder={t('outcomeStatus')}
                        />
                      </div>
                    </div>
                  </>
                );
              })()}

              <div>
                <label className="block text-xs font-semibold text-[#49372C] mb-1">{t('observationNotesLabel')}</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('observationPlaceholder')}
                  rows={3}
                  required
                  className="w-full bg-[#F7F1E9]/50 border border-[#E8D8C5] rounded-lg px-3 py-2 text-sm text-[#49372C] focus:outline-none focus:ring-2 focus:ring-[#B65332]/20 focus:border-[#B65332]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8D8C5]/50">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-[#E8D8C5] rounded-lg text-sm font-medium text-[#49372C] hover:bg-[#F7F1E9] cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#B65332] hover:bg-[#9E4528] text-white rounded-lg text-sm font-medium shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? t('recording') : t('saveAndRetainMemory')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
