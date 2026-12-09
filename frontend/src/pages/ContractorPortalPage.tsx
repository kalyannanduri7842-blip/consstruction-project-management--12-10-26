import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Briefcase, FileSpreadsheet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';

export function ContractorPortalPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');
  const [contractId, setContractId] = useState('');
  const [workPackage, setWorkPackage] = useState('Structural Steel Truss Phase 2');
  const [completionPercent, setCompletionPercent] = useState(55);
  const [billedAmount, setBilledAmount] = useState(425000);

  const { data: finData } = useQuery({ queryKey: ['finance'], queryFn: async () => (await api.get('/finance/overview')).data.data });

  useEffect(() => {
    if (!contractId && finData?.contracts?.length > 0) setContractId(finData.contracts[0]._id);
  }, [finData, contractId]);

  const billMut = useMutation({
    mutationFn: () => api.post('/contractor/bill', { contractId, workPackage, completionPercent, billedAmount }),
    onSuccess: (r) => {
      setMsg(`Subcontractor Invoice ${r.data.data.invoice.invoiceNumber} submitted`);
      qc.invalidateQueries({ queryKey: ['finance'] });
    },
  });

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Contractor &amp; Subcontractor Portal</h1>
            <p className="text-sm text-slate-400">Track active work contracts, report milestone completion percentages &amp; submit RA bills.</p>
          </div>
          {msg && <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs text-orange-200">{msg}</div>}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <FileSpreadsheet className="h-5 w-5 text-orange-400" /> Submit Subcontract Work &amp; Payment Bill
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); billMut.mutate(); }} className="space-y-3 text-xs">
              <select value={contractId} onChange={(e) => setContractId(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                {(finData?.contracts || []).map((c: { _id: string; contractNumber: string; workCategory: string; projectId?: { code?: string } }) => (
                  <option key={c._id} value={c._id}>{c.contractNumber} ({c.projectId?.code}) — {c.workCategory}</option>
                ))}
              </select>
              <input required value={workPackage} onChange={(e) => setWorkPackage(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-slate-400">Completion (%)</label>
                  <input type="number" max={100} value={completionPercent} onChange={(e) => setCompletionPercent(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-slate-400">Bill Amount (₹)</label>
                  <input type="number" value={billedAmount} onChange={(e) => setBilledAmount(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                </div>
              </div>
              <button disabled={!contractId} type="submit" className="w-full rounded-lg bg-orange-600 py-2 font-semibold text-white hover:bg-orange-500">
                Submit Work Bill (+18% GST)
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <Briefcase className="h-5 w-5 text-emerald-400" /> Assigned Contracts &amp; Submittals
            </h2>
            <div className="space-y-3 text-xs">
              {(finData?.contracts || []).map((c: { _id: string; contractNumber: string; workCategory: string; contractAmount: number; completionPercent: number; status: string }) => (
                <div key={c._id} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="flex justify-between font-bold text-white">
                    <span>{c.contractNumber} • {c.workCategory}</span>
                    <span className="text-emerald-300">{c.completionPercent}%</span>
                  </div>
                  <div className="mt-1 text-slate-400">Value: ₹{c.contractAmount.toLocaleString()} • {c.status}</div>
                </div>
              ))}
              {(finData?.subcontracts || []).map((s: { _id: string; workPackage: string; billedAmount: number; paymentRequestStatus: string }) => (
                <div key={s._id} className="flex justify-between rounded-lg bg-slate-950 px-3 py-2">
                  <span className="text-slate-200">{s.workPackage}</span>
                  <span className="text-amber-300">₹{s.billedAmount.toLocaleString()} ({s.paymentRequestStatus})</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
