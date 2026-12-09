import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, ShieldAlert, TrendingUp, Users } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Navbar } from '../components/Navbar';
import { api } from '../services/api';

export function SuperAdminPortalPage() {
  const qc = useQueryClient();
  const { data: analytics } = useQuery({ queryKey: ['sa-analytics'], queryFn: async () => (await api.get('/analytics')).data.data });
  const { data: gov } = useQuery({ queryKey: ['sa-gov'], queryFn: async () => (await api.get('/super-admin/governance')).data.data });

  const toggleCompany = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => api.patch(`/super-admin/companies/${id}`, { isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['sa-gov'] }),
  });

  const kpis = analytics?.kpis;

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Platform Super Admin Governance</h1>
          <p className="text-sm text-slate-400">Multi-tenant company onboarding, platform budgets vs expenses analytics, RBAC users &amp; audit logs.</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Construction Companies', val: kpis?.companiesCount ?? 0 },
            { label: 'Total Projects', val: kpis?.totalProjects ?? 0 },
            { label: 'Active Sites/Workforce', val: kpis?.workforceCount ?? 0 },
            { label: 'Total Contract Budgets', val: `₹${((kpis?.totalBudget ?? 0) / 100000).toFixed(1)}L` },
            { label: 'Paid Client Revenue', val: `₹${((kpis?.paidRevenue ?? 0) / 100000).toFixed(1)}L` },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl border border-slate-800 bg-navy-900 p-4">
              <div className="text-xs text-slate-400">{k.label}</div>
              <div className="mt-1 text-xl font-bold text-white">{k.val}</div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5 lg:col-span-7">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <TrendingUp className="h-5 w-5 text-orange-400" /> Platform Planned Budget vs Actual Expenses
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.budgetVsActualSeries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }} />
                  <Area type="monotone" dataKey="planned" stroke="#f97316" fill="#f9731622" />
                  <Area type="monotone" dataKey="actual" stroke="#10b981" fill="#10b98122" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5 lg:col-span-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <Building2 className="h-5 w-5 text-orange-400" /> Construction Company Tenants ({gov?.companies?.length || 0})
            </h2>
            <div className="space-y-3 text-xs">
              {(gov?.companies || []).map((c: { _id: string; name: string; code: string; city: string; subscriptionPlan: string; isActive: boolean }) => (
                <div key={c._id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950 p-3">
                  <div>
                    <div className="font-bold text-white">{c.name} ({c.code})</div>
                    <div className="text-slate-400">{c.city} • {c.subscriptionPlan}</div>
                  </div>
                  <button
                    onClick={() => toggleCompany.mutate({ id: c._id, isActive: !c.isActive })}
                    className={`rounded-lg px-3 py-1.5 font-semibold ${c.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}
                  >
                    {c.isActive ? 'ACTIVE' : 'SUSPENDED'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <Users className="h-5 w-5 text-sky-400" /> Platform User Directory ({gov?.users?.length || 0})
            </h2>
            <div className="max-h-72 space-y-2 overflow-y-auto text-xs">
              {(gov?.users || []).map((u: { _id: string; fullName: string; email: string; role: string; companyId?: { code?: string } }) => (
                <div key={u._id} className="flex items-center justify-between rounded-lg bg-slate-950 px-3 py-2">
                  <div>
                    <div className="font-semibold text-white">{u.fullName} ({u.companyId?.code || 'PLATFORM'})</div>
                    <div className="text-slate-400">{u.email}</div>
                  </div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-orange-300">{u.role}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-navy-900 p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
              <ShieldAlert className="h-5 w-5 text-amber-400" /> Audit Trail ({gov?.auditLogs?.length || 0})
            </h2>
            <div className="max-h-72 space-y-2 overflow-y-auto text-xs">
              {(gov?.auditLogs || []).map((a: { _id: string; action: string; actorRole: string; entityType: string; details?: string }) => (
                <div key={a._id} className="rounded-lg bg-slate-950 px-3 py-2">
                  <div className="font-semibold text-slate-200">{a.action} ({a.entityType})</div>
                  <div className="text-slate-400">Role: {a.actorRole} {a.details ? `• ${a.details}` : ''}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
