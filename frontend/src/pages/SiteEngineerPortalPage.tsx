import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckSquare, ClipboardList, PackagePlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';

export function SiteEngineerPortalPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');
  const [projectId, setProjectId] = useState('');
  const [inspectionType, setInspectionType] = useState('Slab Concrete Slump & Core Test');
  const [result, setResult] = useState<'PASSED' | 'FAILED' | 'NEEDS_CORRECTION'>('PASSED');
  const [defectNotes, setDefectNotes] = useState('');

  // Material request
  const [materialId, setMaterialId] = useState('');
  const [quantity, setQuantity] = useState(100);
  const [notes, setNotes] = useState('Required for upcoming pour schedule');

  const { data: projData } = useQuery({ queryKey: ['projects'], queryFn: async () => (await api.get('/projects')).data.data });
  const { data: qsData } = useQuery({ queryKey: ['quality-safety'], queryFn: async () => (await api.get('/quality-safety')).data.data });
  const { data: procData } = useQuery({ queryKey: ['proc-overview'], queryFn: async () => (await api.get('/procurement/overview')).data.data });

  useEffect(() => {
    if (!projectId && projData?.projects?.length > 0) setProjectId(projData.projects[0]._id);
    if (!materialId && procData?.materials?.length > 0) setMaterialId(procData.materials[0]._id);
  }, [projData, procData, projectId, materialId]);

  const inspMut = useMutation({
    mutationFn: () => api.post('/quality-inspections', { projectId, inspectionType, result, defectNotes }),
    onSuccess: (r) => {
      const extra = r.data.data.correctiveTaskId ? ' — Auto-created Corrective Task!' : '';
      setMsg(`Quality inspection logged (${r.data.data.result})${extra}`);
      setDefectNotes('');
      qc.invalidateQueries({ queryKey: ['quality-safety'] });
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const reqMatMut = useMutation({
    mutationFn: () => api.post('/material-requests', { projectId, materialId, quantity, notes }),
    onSuccess: () => {
      setMsg('Material Request sent to Project Manager for approval.');
      qc.invalidateQueries({ queryKey: ['proc-overview'] });
    },
  });

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Site Engineer QA &amp; Material Control</h1>
            <p className="text-sm text-slate-400">Execute structural quality checks (failed audits trigger corrective tasks) and raise site material requisitions.</p>
          </div>
          {msg && <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs text-orange-200">{msg}</div>}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <CheckSquare className="h-5 w-5 text-emerald-400" /> Record Structural Quality Inspection
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); inspMut.mutate(); }} className="space-y-3 text-xs">
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                {(projData?.projects || []).map((p: { _id: string; code: string; name: string }) => (
                  <option key={p._id} value={p._id}>{p.code} — {p.name}</option>
                ))}
              </select>
              <input required value={inspectionType} onChange={(e) => setInspectionType(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <select value={result} onChange={(e) => setResult(e.target.value as 'PASSED' | 'FAILED' | 'NEEDS_CORRECTION')} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                <option value="PASSED">PASSED</option>
                <option value="FAILED">FAILED (Spawns Corrective Task)</option>
                <option value="NEEDS_CORRECTION">NEEDS_CORRECTION</option>
              </select>
              <input placeholder="Defect notes / test readings" value={defectNotes} onChange={(e) => setDefectNotes(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <button type="submit" className="w-full rounded-lg bg-emerald-600 py-2 font-semibold text-white hover:bg-emerald-500">
                Submit Quality Inspection
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <PackagePlus className="h-5 w-5 text-orange-400" /> Raise Site Material Request
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); reqMatMut.mutate(); }} className="space-y-3 text-xs">
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                {(projData?.projects || []).map((p: { _id: string; code: string; name: string }) => (
                  <option key={p._id} value={p._id}>{p.code} — {p.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <select value={materialId} onChange={(e) => setMaterialId(e.target.value)} className="col-span-2 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  {(procData?.materials || []).map((m: { _id: string; sku: string; name: string; unit: string }) => (
                    <option key={m._id} value={m._id}>{m.sku} — {m.name} ({m.unit})</option>
                  ))}
                </select>
                <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              </div>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <button type="submit" className="w-full rounded-lg bg-orange-600 py-2 font-semibold text-white hover:bg-orange-500">
                Submit Material Requisition
              </button>
            </form>
          </section>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
            <ClipboardList className="h-5 w-5 text-sky-400" /> Recent Site Quality Audit History ({qsData?.qualityInspections?.length || 0})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {(qsData?.qualityInspections || []).map((q: { _id: string; inspectionType: string; result: string; defectNotes?: string; projectId?: { code?: string } }) => (
              <div key={q._id} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <div className="flex justify-between font-semibold text-white">
                  <span>{q.projectId?.code}</span>
                  <span className={q.result === 'PASSED' ? 'text-emerald-300' : 'text-rose-400'}>{q.result}</span>
                </div>
                <div className="mt-1 text-slate-300">{q.inspectionType}</div>
                {q.defectNotes && <div className="mt-1 text-slate-500">{q.defectNotes}</div>}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
