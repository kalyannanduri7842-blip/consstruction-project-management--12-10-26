import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building, Download, FolderPlus, IndianRupee } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';

export function CompanyAdminPortalPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');

  // Create Project Form
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState('COMMERCIAL');
  const [location, setLocation] = useState('Gachibowli, Hyderabad');
  const [totalBudget, setTotalBudget] = useState(25000000);

  // Record Expense Form
  const [expProjId, setExpProjId] = useState('');
  const [expCat, setExpCat] = useState('MATERIALS');
  const [expDesc, setExpDesc] = useState('');
  const [expAmt, setExpAmt] = useState(125000);

  const { data: analytics } = useQuery({ queryKey: ['ca-analytics'], queryFn: async () => (await api.get('/analytics')).data.data });
  const { data: projData } = useQuery({ queryKey: ['projects'], queryFn: async () => (await api.get('/projects')).data.data });
  const { data: finData } = useQuery({ queryKey: ['finance'], queryFn: async () => (await api.get('/finance/overview')).data.data });

  useEffect(() => {
    if (!expProjId && projData?.projects?.length > 0) setExpProjId(projData.projects[0]._id);
  }, [projData, expProjId]);

  const createProjMut = useMutation({
    mutationFn: () => api.post('/projects', { name, code, category, location, totalBudget }),
    onSuccess: (r) => {
      setName('');
      setCode('');
      setMsg(`Initialized Project ${r.data.data.code} with Milestones & Budget`);
      qc.invalidateQueries({ queryKey: ['projects'] });
      qc.invalidateQueries({ queryKey: ['ca-analytics'] });
    },
    onError: (e: unknown) => setMsg((e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error creating project'),
  });

  const addExpMut = useMutation({
    mutationFn: () => api.post('/expenses', { projectId: expProjId, category: expCat, description: expDesc, amount: expAmt }),
    onSuccess: () => {
      setExpDesc('');
      setMsg('Expense ledger updated.');
      qc.invalidateQueries({ queryKey: ['finance'] });
      qc.invalidateQueries({ queryKey: ['ca-analytics'] });
    },
  });

  const downloadCsv = async () => {
    const r = await api.get('/reports/export-csv', { responseType: 'blob' });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'buildcore-projects.csv';
    a.click();
  };

  const kpis = analytics?.kpis;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Company Executive &amp; Financial Admin</h1>
            <p className="text-sm text-slate-400">Tenant-isolated portfolio tracking, project creation, budget vs expense control &amp; CSV exports.</p>
          </div>
          <div className="flex items-center gap-3">
            {msg && <span className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 text-xs text-orange-200">{msg}</span>}
            <button onClick={downloadCsv} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800">
              <Download className="h-4 w-4 text-orange-400" /> Export Projects CSV
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Company Projects', val: kpis?.totalProjects ?? 0 },
            { label: 'Allocated Budgets', val: `₹${((kpis?.totalBudget ?? 0) / 100000).toFixed(1)}L` },
            { label: 'Recorded Expenses', val: `₹${((kpis?.totalExpenses ?? 0) / 100000).toFixed(1)}L` },
            { label: 'Client Paid Revenue', val: `₹${((kpis?.paidRevenue ?? 0) / 100000).toFixed(1)}L` },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
              <div className="text-xs text-slate-400">{k.label}</div>
              <div className="mt-1 text-2xl font-bold text-white">{k.val}</div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <FolderPlus className="h-5 w-5 text-orange-400" /> Create Construction Project
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); createProjMut.mutate(); }} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Project Name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
                <input placeholder="Code (BC-HYD-03)" value={code} onChange={(e) => setCode(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  <option value="COMMERCIAL">COMMERCIAL</option>
                  <option value="RESIDENTIAL">RESIDENTIAL</option>
                  <option value="INDUSTRIAL">INDUSTRIAL</option>
                  <option value="BRIDGES">BRIDGES</option>
                  <option value="INFRASTRUCTURE">INFRASTRUCTURE</option>
                </select>
                <input type="number" required value={totalBudget} onChange={(e) => setTotalBudget(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" placeholder="Budget INR" />
              </div>
              <input required placeholder="Project Site Location" value={location} onChange={(e) => setLocation(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <button type="submit" className="w-full rounded-lg bg-orange-600 py-2 font-semibold text-white hover:bg-orange-500">
                Create Project, Site &amp; Base Budget
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <IndianRupee className="h-5 w-5 text-emerald-400" /> Record Project Expense
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); addExpMut.mutate(); }} className="space-y-3 text-xs">
              <select value={expProjId} onChange={(e) => setExpProjId(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                {(projData?.projects || []).map((p: { _id: string; code: string; name: string }) => (
                  <option key={p._id} value={p._id}>{p.code} — {p.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select value={expCat} onChange={(e) => setExpCat(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  {['MATERIALS', 'LABOR', 'EQUIPMENT', 'CONTRACTOR', 'TRANSPORT', 'OTHER'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" required value={expAmt} onChange={(e) => setExpAmt(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </div>
              <input required placeholder="Expense voucher description" value={expDesc} onChange={(e) => setExpDesc(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <button type="submit" className="w-full rounded-lg bg-emerald-600 py-2 font-semibold text-white hover:bg-emerald-500">
                Post Expense &amp; Check Budget Cap
              </button>
            </form>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5 lg:col-span-6">
            <h2 className="mb-4 text-base font-semibold text-white">Budget vs Actual Spend</h2>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.budgetVsActualSeries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                  <Bar dataKey="planned" fill="#f97316" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actual" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5 lg:col-span-6">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
              <Building className="h-5 w-5 text-sky-400" /> Active Projects &amp; Recent Expenses ({finData?.expenses?.length || 0})
            </h2>
            <div className="space-y-2 text-xs">
              {(projData?.projects || []).map((p: { _id: string; code: string; name: string; location: string; progressPercent: number; status: string }) => (
                <div key={p._id} className="flex items-center justify-between rounded-xl bg-slate-950 p-3">
                  <div>
                    <div className="font-bold text-white">{p.code} • {p.name}</div>
                    <div className="text-slate-400">{p.location}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-orange-300">{p.progressPercent}%</div>
                    <div className="text-[10px] text-slate-400">{p.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
