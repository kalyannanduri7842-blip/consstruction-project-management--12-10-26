import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Boxes, ShoppingCart, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';

export function ProcurementPortalPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');
  const [materialId, setMaterialId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [quantity, setQuantity] = useState(150);

  const { data: procData } = useQuery({ queryKey: ['proc-overview'], queryFn: async () => (await api.get('/procurement/overview')).data.data });

  useEffect(() => {
    if (!materialId && procData?.materials?.length > 0) setMaterialId(procData.materials[0]._id);
    if (!supplierId && procData?.suppliers?.length > 0) setSupplierId(procData.suppliers[0]._id);
    if (!warehouseId && procData?.warehouses?.length > 0) setWarehouseId(procData.warehouses[0]._id);
  }, [procData, materialId, supplierId, warehouseId]);

  const poMut = useMutation({
    mutationFn: () => api.post('/purchase-orders', { materialId, supplierId, warehouseId, quantity }),
    onSuccess: (r) => {
      setMsg(`PO ${r.data.data.poNumber} generated`);
      qc.invalidateQueries({ queryKey: ['proc-overview'] });
    },
  });

  const receiveMut = useMutation({
    mutationFn: (poId: string) => api.post(`/purchase-orders/${poId}/receive`, {}),
    onSuccess: (r) => {
      setMsg(`GRN ${r.data.data.grn.grnNumber} recorded — Stock updated`);
      qc.invalidateQueries({ queryKey: ['proc-overview'] });
    },
  });

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Procurement, Warehouses &amp; Inventory Ledger</h1>
            <p className="text-sm text-slate-400">Issue POs, log atomic Goods Receipts (GRN), enforce zero-negative warehouse balances &amp; track supplier bills.</p>
          </div>
          {msg && <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs text-orange-200">{msg}</div>}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <ShoppingCart className="h-5 w-5 text-orange-400" /> Generate Supplier Purchase Order
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); poMut.mutate(); }} className="space-y-3 text-xs">
              <select value={materialId} onChange={(e) => setMaterialId(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                {(procData?.materials || []).map((m: { _id: string; sku: string; name: string; unitPrice: number }) => (
                  <option key={m._id} value={m._id}>{m.sku} — {m.name} (₹{m.unitPrice})</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select value={supplierId} onChange={(e) => setSupplierId(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  {(procData?.suppliers || []).map((s: { _id: string; name: string }) => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>
                <select value={warehouseId} onChange={(e) => setWarehouseId(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  {(procData?.warehouses || []).map((w: { _id: string; name: string }) => <option key={w._id} value={w._id}>{w.name}</option>)}
                </select>
              </div>
              <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <button type="submit" className="w-full rounded-lg bg-orange-600 py-2 font-semibold text-white hover:bg-orange-500">Issue Purchase Order</button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <Truck className="h-5 w-5 text-emerald-400" /> Open &amp; Delivered Purchase Orders
            </h2>
            <div className="max-h-56 space-y-2 overflow-y-auto text-xs">
              {(procData?.purchaseOrders || []).map((po: { _id: string; poNumber: string; quantity: number; totalCost: number; status: string; materialId?: { name?: string }; supplierId?: { name?: string } }) => (
                <div key={po._id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div>
                    <div className="font-bold text-white">{po.poNumber} • {po.materialId?.name} ({po.quantity})</div>
                    <div className="text-slate-400">{po.supplierId?.name} • ₹{po.totalCost.toLocaleString()} • {po.status}</div>
                  </div>
                  {po.status === 'ISSUED' && (
                    <button onClick={() => receiveMut.mutate(po._id)} className="rounded bg-emerald-600 px-3 py-1.5 font-semibold text-white">Record GRN</button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
            <Boxes className="h-5 w-5 text-sky-400" /> Warehouse Stock Balances &amp; QR Codes
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {(procData?.inventory || []).map((inv: { _id: string; availableQty: number; materialId?: { name?: string; sku?: string; qrPayload?: string; unit?: string }; warehouseId?: { name?: string } }) => (
              <div key={inv._id} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="font-bold text-white">{inv.materialId?.name}</div>
                <div className="text-slate-400">{inv.materialId?.sku} • {inv.warehouseId?.name} • QR: {inv.materialId?.qrPayload}</div>
                <div className="mt-2 font-semibold text-emerald-300">Available: {inv.availableQty} {inv.materialId?.unit}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
