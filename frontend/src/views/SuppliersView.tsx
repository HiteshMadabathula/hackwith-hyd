import React, { useEffect, useState } from 'react';
import { Building2, Star, Clock, ShieldCheck, Mail, MapPin, ChevronRight, Package, ShoppingCart, Sparkles, Zap, Power, Cpu, Store } from 'lucide-react';
import { apiClient, Supplier, OrderRecord } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';
import { SupplierDetailView } from './SupplierDetailView';
import { LoadingScreen } from '../components/LoadingScreen';

export const SuppliersView: React.FC = () => {
  const { t } = useLanguage();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    Promise.all([apiClient.getSuppliers(), apiClient.getOrders()])
      .then(([supRes, ordRes]) => {
        setSuppliers(supRes.suppliers);
        setOrders(ordRes.orders);
        if (selectedSupplier) {
          const updated = supRes.suppliers.find(s => s.supplierId === selectedSupplier.supplierId);
          if (updated) setSelectedSupplier(updated);
        }
      })
      .catch(err => console.error('Failed to load suppliers data', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading Supplier Catalog & Reliability Ratings..." />;
  }

  if (selectedSupplier) {
    return (
      <SupplierDetailView
        supplier={selectedSupplier}
        orders={orders}
        onBack={() => setSelectedSupplier(null)}
        onStockUpdated={loadData}
      />
    );
  }

  const getShopIcon = (supplierId: string) => {
    switch (supplierId) {
      case 'SUP-A':
        return <Zap className="w-6 h-6 text-emerald-400" />;
      case 'SUP-B':
        return <Power className="w-6 h-6 text-blue-400" />;
      case 'SUP-C':
        return <Cpu className="w-6 h-6 text-purple-400" />;
      default:
        return <Store className="w-6 h-6 text-gray-300" />;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t('suppliersTitle')}</h2>
          <p className="text-sm text-slate-500">{t('suppliersSubtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
            {suppliers.length} {t('registeredSuppliers')}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {suppliers.map(supplier => {
          const isReliable = supplier.metrics.deliveryReliabilityPercent >= 90;

          return (
            <div
              key={supplier.supplierId}
              onClick={() => setSelectedSupplier(supplier)}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden transition-all duration-200 hover:border-emerald-500 hover:shadow-md cursor-pointer group"
            >
              <div className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                {/* LEFT: Shop Icon Placeholder */}
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-sm shrink-0 border border-slate-800 group-hover:scale-105 transition-transform">
                    {getShopIcon(supplier.supplierId)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-slate-900 text-lg group-hover:text-emerald-600 transition-colors">{supplier.name}</h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        isReliable ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {isReliable ? t('reliable') : t('delayRisk')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> Industrial Hub, Sector 4 • ID: {supplier.supplierId}
                    </p>
                  </div>
                </div>

                {/* RIGHT: Key Metrics Summary */}
                <div className="flex flex-wrap items-center gap-6 md:gap-8 w-full md:w-auto justify-between md:justify-end">
                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-slate-400 block font-medium">{t('qualityRating')}</span>
                    <span className="text-sm font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {supplier.metrics.qualityRating} / 5.0
                    </span>
                  </div>

                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-slate-400 block font-medium">{t('deliveryReliability')}</span>
                    <span className="text-sm font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> {supplier.metrics.deliveryReliabilityPercent}%
                    </span>
                  </div>

                  <div className="text-left md:text-right">
                    <span className="text-[11px] text-slate-400 block font-medium">{t('avgSpeed')}</span>
                    <span className="text-sm font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-blue-600" /> {supplier.metrics.deliverySpeedDays} days
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-slate-100 text-slate-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
