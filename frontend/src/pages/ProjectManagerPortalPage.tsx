import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ClipboardCheck, KanbanSquare, PackageCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';

export function ProjectManagerPortalPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('HIGH');
  const [dependsOnTaskId, setDependsOnTaskId] = useState('');

  const { data: projData } = useQuery({ queryKey: ['projects'], queryFn: async () => (await api.get('/projects')).data.data });
  const { data: dprs = [] } = useQuery({ queryKey: ['dprs'], queryFn: async () => (await api.get('/dpr')).data.data });
  const { data: procData } = useQuery({ queryKey: ['proc-overview'], queryFn: async () => (await api.get('/procurement/overview')).data.data });

  useEffect(() => {
    if (!projectId && projData?.projects?.length > 0) setProjectId(projData.projects[0]._id);
  }, [projData, projectId]);

  const createTaskMut = useMutation({
    mutationFn: () => api.post('/tasks', { projectId, title, priority, dependsOnTaskId: dependsOnTaskId || undefined }),
    onSuccess: () => {
      setTitle('');
      setDependsOnTaskId('');
      setMsg('Task created & broadcast to site team.');
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const updateTaskMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/tasks/${id}/status`, { status }),
    onSuccess: () => {
      setMsg('Task status updated cleanly.');
      qc.invalidateQueries({ queryKey: ['projects'] });
    },
    onError: (e: unknown) => setMsg((e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Task blocked by prerequisite dependency'),
  });

  const reviewDprMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => api.patch(`/dpr/${id}/review`, { status, remarks: `Reviewed by PM (${status})` }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dprs'] }),
  });

  const approveMrMut = useMutation({
    mutationFn: (id: string) => api.patch(`/material-requests/${id}/approve`),
    onSuccess: () => {
      setMsg('Material Request approved for Procurement PO.');
      qc.invalidateQueries({ queryKey: ['proc-overview'] });
    },
  });

  const tasks = projData?.tasks || [];

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Project Manager Scheduling &amp; Approvals</h1>
            <p className="text-sm text-slate-400">Task DAG dependencies, milestones progress, DPR sign-off &amp; material request approvals.</p>
          </div>
          {msg && <div className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs text-orange-200">{msg}</div>}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <KanbanSquare className="h-5 w-5 text-orange-400" /> Schedule Task with Dependency Lock
            </h2>
            <form onSubmit={(e) => { e.preventDefault(); createTaskMut.mutate(); }} className="space-y-3 text-xs">
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                {(projData?.projects || []).map((p: { _id: string; code: string; name: string }) => (
                  <option key={p._id} value={p._id}>{p.code} — {p.name}</option>
                ))}
              </select>
              <input required placeholder="Task Title (e.g., Floor 4 Beam Pouring)" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white" />
              <div className="grid grid-cols-2 gap-2">
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
                <select value={dependsOnTaskId} onChange={(e) => setDependsOnTaskId(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white">
                  <option value="">No Prerequisite Task</option>
                  {tasks.filter((t: { status: string }) => t.status !== 'COMPLETED').map((t: { _id: string; title: string }) => (
                    <option key={t._id} value={t._id}>Depends on: {t.title}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full rounded-lg bg-orange-600 py-2 font-semibold text-white hover:bg-orange-500">
                Create Task &amp; Link Dependency
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <PackageCheck className="h-5 w-5 text-emerald-400" /> Material Request Approvals
            </h2>
            <div className="max-h-56 space-y-2 overflow-y-auto text-xs">
              {(procData?.requests || []).map((mr: { _id: string; quantity: number; status: string; materialId?: { name?: string }; projectId?: { code?: string } }) => (
                <div key={mr._id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div>
                    <div className="font-semibold text-white">{mr.materialId?.name} ({mr.quantity} units)</div>
                    <div className="text-slate-400">Project: {mr.projectId?.code} • {mr.status}</div>
                  </div>
                  {mr.status === 'PENDING' && (
                    <button onClick={() => approveMrMut.mutate(mr._id)} className="rounded bg-emerald-600 px-3 py-1.5 font-semibold text-white">Approve</button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
              <CheckCircle2 className="h-5 w-5 text-sky-400" /> Task Execution Board ({tasks.length})
            </h2>
            <div className="space-y-2 text-xs">
              {tasks.map((t: { _id: string; title: string; priority: string; status: string }) => (
                <div key={t._id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div>
                    <div className="font-semibold text-white">{t.title}</div>
                    <div className="text-slate-400">Priority: {t.priority} • Status: {t.status}</div>
                  </div>
                  {t.status !== 'COMPLETED' && (
                    <button onClick={() => updateTaskMut.mutate({ id: t._id, status: 'COMPLETED' })} className="rounded bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-500">
                      Mark Done
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
              <ClipboardCheck className="h-5 w-5 text-amber-400" /> Daily Progress Reports Review ({dprs.length})
            </h2>
            <div className="space-y-2 text-xs">
              {dprs.map((d: { _id: string; reportDate: string; workforceCount: number; workCompleted: string; status: string; projectId?: { code?: string } }) => (
                <div key={d._id} className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{d.projectId?.code} • {d.reportDate} ({d.workforceCount} workers)</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-orange-300">{d.status}</span>
                  </div>
                  <p className="mt-1 text-slate-400">{d.workCompleted}</p>
                  {d.status === 'SUBMITTED' && (
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => reviewDprMut.mutate({ id: d._id, status: 'APPROVED' })} className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white">Approve DPR</button>
                      <button onClick={() => reviewDprMut.mutate({ id: d._id, status: 'CORRECTION_REQUESTED' })} className="rounded bg-rose-600 px-2.5 py-1 font-semibold text-white">Request Correction</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
