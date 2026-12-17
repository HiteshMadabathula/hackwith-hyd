import React, { useEffect, useState } from 'react';
import { Brain, ShieldCheck, Server, Sparkles, CheckCircle2, History, Database, Cpu } from 'lucide-react';
import { apiClient, OrderRecord, Supplier } from '../services/api';
import { LoadingScreen } from '../components/LoadingScreen';

export const MemoryView: React.FC = () => {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([apiClient.getOrders(), apiClient.getSuppliers()])
      .then(([ordRes, supRes]) => {
        setOrders(ordRes.orders);
        setSuppliers(supRes.suppliers);
      })
      .catch(err => console.error('Failed to load memory intelligence data', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingScreen message="Loading Hindsight Long-Term Memory Intelligence..." />;
  }

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Hindsight Memory Intelligence</h2>
          <p className="text-sm text-slate-500">Contextual long-term agent memory engine capturing supplier experiences, observations, and lessons.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-200 text-xs font-semibold">
            <Brain className="w-4 h-4 text-indigo-600" /> Bank ID: vendorlens-procurement
          </span>
        </div>
      </div>

      {/* Mode Status Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base">Hindsight Memory Connection Status</h3>
          </div>
          <p className="text-slate-300 text-xs max-w-2xl leading-relaxed">
            VendorLens integrates with Hindsight for core learning operations (<code className="bg-slate-800 px-1.5 py-0.5 rounded text-emerald-300">retain</code>, <code className="bg-slate-800 px-1.5 py-0.5 rounded text-emerald-300">recall</code>, <code className="bg-slate-800 px-1.5 py-0.5 rounded text-emerald-300">reflect</code>). When API credentials are unconfigured, the system automatically runs on a resilient <strong>Local Resilient In-Memory Fallback Mode</strong>.
          </p>
        </div>
        <div className="bg-slate-800/80 border border-slate-700 p-3 rounded-lg text-xs font-medium space-y-1 shrink-0">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>Active Store: Resilient Fallback / Cloud REST</span>
          </div>
          <div className="text-slate-400">Vectorize Hindsight Engine v1.0</div>
        </div>
      </div>

      {/* Memory Intelligence Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Active Supplier Memories & Retained Observations</h3>
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md">
                {orders.length} Contextual Memories
              </span>
            </div>
            <div className="divide-y divide-slate-200">
              {orders.map(order => (
                <div key={order.orderId} className="p-5 hover:bg-slate-50/50 transition-colors space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{order.supplierName}</span>
                      <span className="font-mono text-xs text-slate-400">({order.supplierId})</span>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                      order.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : order.status === 'delayed'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200/60 font-sans">
                    "{order.notes}"
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Order: {order.orderId} • Product: {order.productName} ({order.quantity} units)</span>
                    <span>Logged: {order.orderedAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* How Hindsight Influences Recommendations */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">How Memory Drives AI Decisions</h3>
                <p className="text-xs text-slate-500">Retrieval-augmented intelligence</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 space-y-1">
                <span className="font-bold text-slate-800 block">1. Dynamic Recall</span>
                <p>When a user asks for a recommendation, the agent queries Hindsight for past delivery delays or defects associated with candidate suppliers.</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 space-y-1">
                <span className="font-bold text-slate-800 block">2. Risk Mitigation Trade-offs</span>
                <p>If the cheapest supplier has a recorded history of delayed deliveries in Hindsight, the agent explicitly overrides price to recommend a reliable vendor when urgency is specified.</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/60 space-y-1">
                <span className="font-bold text-slate-800 block">3. Continuous Adaptation</span>
                <p>Newly recorded purchase experiences are retained instantly, ensuring future queries instantly adapt to recent supplier performance shifts.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
