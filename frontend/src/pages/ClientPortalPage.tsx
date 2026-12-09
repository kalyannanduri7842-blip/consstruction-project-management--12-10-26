import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, CheckCircle, CreditCard, FileText } from 'lucide-react';
import { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';

export function ClientPortalPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');

  const { data: projData } = useQuery({ queryKey: ['client-projects'], queryFn: async () => (await api.get('/projects')).data.data });
  const { data: finData } = useQuery({ queryKey: ['client-finance'], queryFn: async () => (await api.get('/finance/overview')).data.data });
  const { data: tickets = [] } = useQuery({ queryKey: ['client-tickets'], queryFn: async () => (await api.get('/support/tickets')).data.data });

  const payMut = useMutation({
    mutationFn: ({ paymentId, simulateFailure }: { paymentId: string; simulateFailure?: boolean }) =>
      api.post('/payments/verify', { paymentId, simulateFailure }),
    onSuccess: (r) => {
      setMsg(`Payment verified cleanly: ${r.data.data.payment.status}`);
      qc.invalidateQueries({ queryKey: ['client-finance'] });
    },
  });

  const ticketMut = useMutation({
    mutationFn: () => api.post('/support/tickets', { subject, description }),
    onSuccess: () => {
      setSubject('');
      setDescription('');
      setMsg('Support / feedback ticket registered.');
      qc.invalidateQueries({ queryKey: ['client-tickets'] });
    },
  });

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Client / Project Owner Portal</h1>
            <p className="text-sm text-slate-400">Monitor assigned construction projects, milestones progress, GST invoices &amp; Razorpay payments.</p>
          </div>
          {msg && <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs text-orange-200">{msg}</div>}
        </div>

        <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
            <Building2 className="h-5 w-5 text-orange-400" /> Assigned Projects ({projData?.projects?.length || 0}) &amp; Milestones
          </h2>
          <div className="grid gap-4 lg:grid-cols-2 text-xs">
            {(projData?.projects || []).map((p: { _id: string; code: string; name: string; location: string; progressPercent: number; status: string }) => (
              <div key={p._id} className="rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{p.code} — {p.name}</span>
                  <span className="rounded bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-300">{p.progressPercent}% Complete</span>
                </div>
                <div className="mt-1 text-slate-400">{p.location} • Status: {p.status}</div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full bg-orange-500" style={{ width: `${p.progressPercent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <CreditCard className="h-5 w-5 text-emerald-400" /> Invoices &amp; Razorpay Payment Verification
            </h2>
            <div className="space-y-3 text-xs">
              {(finData?.payments || []).map((p: { _id: string; providerOrderId: string; amount: number; status: string; provider: string }) => (
                <div key={p._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div>
                    <div className="font-bold text-white">{p.providerOrderId} • ₹{p.amount.toLocaleString()}</div>
                    <div className="text-slate-400">{p.provider} • Status: {p.status}</div>
                  </div>
                  {p.status !== 'PAID' ? (
                    <div className="flex gap-2">
                      <button onClick={() => payMut.mutate({ paymentId: p._id })} className="rounded bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-500">Pay via Gateway</button>
                      <button onClick={() => payMut.mutate({ paymentId: p._id, simulateFailure: true })} className="rounded border border-rose-500/50 px-2 py-1.5 text-rose-300">Sim Fail</button>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-1 font-semibold text-emerald-300">
                      <CheckCircle className="h-3.5 w-3.5" /> PAID
                    </span>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <FileText className="h-5 w-5 text-sky-400" /> Client Feedback &amp; Support ({tickets.length})
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); ticketMut.mutate(); }} className="space-y-2 text-xs">
              <input required placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <textarea required rows={2} placeholder="Message to project leadership..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <button type="submit" className="rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-500">Submit Ticket</button>
            </form>
            <div className="mt-4 space-y-2 text-xs">
              {tickets.slice(0, 3).map((t: { _id: string; ticketNumber: string; subject: string; status: string }) => (
                <div key={t._id} className="flex justify-between rounded-lg bg-slate-950 px-3 py-2">
                  <span className="text-slate-200">{t.ticketNumber}: {t.subject}</span>
                  <span className="text-sky-300">{t.status}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
