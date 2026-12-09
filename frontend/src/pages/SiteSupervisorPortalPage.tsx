import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, FileText, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';

export function SiteSupervisorPortalPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');
  const [projectId, setProjectId] = useState('');
  const [workerId, setWorkerId] = useState('');
  const [status, setStatus] = useState('PRESENT');
  const [overtimeHours, setOvertimeHours] = useState(1);

  // DPR form
  const [workforceCount, setWorkforceCount] = useState(32);
  const [workCompleted, setWorkCompleted] = useState('');

  // Safety Incident form
  const [incTitle, setIncTitle] = useState('');
  const [severity, setSeverity] = useState('MEDIUM');

  const { data: projData } = useQuery({ queryKey: ['projects'], queryFn: async () => (await api.get('/projects')).data.data });
  const { data: wfData } = useQuery({ queryKey: ['site-workforce'], queryFn: async () => (await api.get('/site/workforce')).data.data });
  const { data: qsData } = useQuery({ queryKey: ['quality-safety'], queryFn: async () => (await api.get('/quality-safety')).data.data });

  useEffect(() => {
    if (!projectId && projData?.projects?.length > 0) setProjectId(projData.projects[0]._id);
    if (!workerId && wfData?.workers?.length > 0) setWorkerId(wfData.workers[0]._id);
  }, [projData, wfData, projectId, workerId]);

  const attMut = useMutation({
    mutationFn: () => api.post('/attendance', { workerId, projectId, date: new Date().toISOString().slice(0, 10), status, overtimeHours }),
    onSuccess: (r) => {
      setMsg(`Attendance logged • Wage computed: ₹${r.data.data.wageEarned}`);
      qc.invalidateQueries({ queryKey: ['site-workforce'] });
    },
  });

  const dprMut = useMutation({
    mutationFn: () => api.post('/dpr', { projectId, reportDate: new Date().toISOString().slice(0, 10), workforceCount, workCompleted }),
    onSuccess: () => {
      setWorkCompleted('');
      setMsg('Daily Progress Report submitted to PM.');
    },
  });

  const incMut = useMutation({
    mutationFn: () => api.post('/safety-incidents', { projectId, title: incTitle, severity }),
    onSuccess: () => {
      setIncTitle('');
      setMsg('Safety Incident logged & broadcast.');
      qc.invalidateQueries({ queryKey: ['quality-safety'] });
    },
  });

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Site Supervisor Attendance, DPR &amp; Safety</h1>
            <p className="text-sm text-slate-400">Record daily worker attendance &amp; overtime wages, file DPR logs, and report PPE or safety incidents.</p>
          </div>
          {msg && <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs text-orange-200">{msg}</div>}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <Users className="h-5 w-5 text-emerald-400" /> Worker Attendance &amp; Wage
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); attMut.mutate(); }} className="space-y-3 text-xs">
              <select value={workerId} onChange={(e) => setWorkerId(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                {(wfData?.workers || []).map((w: { _id: string; fullName: string; tradeSkill: string; dailyWage: number }) => (
                  <option key={w._id} value={w._id}>{w.fullName} ({w.tradeSkill}) — ₹{w.dailyWage}/d</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  {['PRESENT', 'HALF_DAY', 'ABSENT', 'LEAVE', 'OVERTIME'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <input type="number" min={0} max={8} value={overtimeHours} onChange={(e) => setOvertimeHours(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" placeholder="OT hrs" />
              </div>
              <button type="submit" className="w-full rounded-lg bg-emerald-600 py-2 font-semibold text-white hover:bg-emerald-500">Mark Today Attendance</button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <FileText className="h-5 w-5 text-sky-400" /> Submit Daily Progress Report
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); dprMut.mutate(); }} className="space-y-3 text-xs">
              <input type="number" value={workforceCount} onChange={(e) => setWorkforceCount(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" placeholder="Headcount" />
              <textarea required rows={3} placeholder="Summary of site work completed today..." value={workCompleted} onChange={(e) => setWorkCompleted(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <button type="submit" className="w-full rounded-lg bg-sky-600 py-2 font-semibold text-white hover:bg-sky-500">Submit DPR to PM</button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <AlertTriangle className="h-5 w-5 text-rose-400" /> Safety / Hazard Report
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); incMut.mutate(); }} className="space-y-3 text-xs">
              <input required placeholder="Hazard / incident title" value={incTitle} onChange={(e) => setIncTitle(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH (Triggers Site Review)</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
              <button type="submit" className="w-full rounded-lg bg-rose-600 py-2 font-semibold text-white hover:bg-rose-500">Log Safety Incident</button>
            </form>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5 text-xs">
            <h3 className="mb-3 text-sm font-semibold text-white">Recent Attendance &amp; Payroll Log</h3>
            <div className="space-y-2">
              {(wfData?.attendance || []).slice(0, 6).map((a: { _id: string; date: string; status: string; wageEarned: number; workerId?: { fullName?: string; tradeSkill?: string } }) => (
                <div key={a._id} className="flex justify-between rounded-lg bg-slate-950 px-3 py-2">
                  <span className="text-slate-200">{a.workerId?.fullName} ({a.workerId?.tradeSkill}) • {a.date}</span>
                  <span className="font-semibold text-emerald-300">{a.status} — ₹{a.wageEarned}</span>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5 text-xs">
            <h3 className="mb-3 text-sm font-semibold text-white">Safety Incident Ledger ({qsData?.safetyIncidents?.length || 0})</h3>
            <div className="space-y-2">
              {(qsData?.safetyIncidents || []).map((s: { _id: string; title: string; severity: string; status: string }) => (
                <div key={s._id} className="flex justify-between rounded-lg bg-slate-950 px-3 py-2">
                  <span className="text-slate-200">{s.title}</span>
                  <span className="font-semibold text-amber-300">{s.severity} • {s.status}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
