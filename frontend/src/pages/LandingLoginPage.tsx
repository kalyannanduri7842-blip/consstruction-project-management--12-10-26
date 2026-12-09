import { Building2, CheckCircle2, ClipboardList, HardHat, PackageCheck, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Navbar, ROLE_ROUTES } from '../components/Navbar';
import { api } from '../services/api';
import { setSession, UserRole } from '../store';

const DEMO_ACCOUNTS: Array<{ label: string; email: string; password: string; role: UserRole }> = [
  { label: 'Super Admin', email: 'superadmin@buildcore.com', password: 'SuperAdmin@123', role: 'SUPER_ADMIN' },
  { label: 'Company Admin', email: 'companyadmin@buildcore.com', password: 'CompanyAdmin@123', role: 'COMPANY_ADMIN' },
  { label: 'Project Manager', email: 'pm@buildcore.com', password: 'Manager@123', role: 'PROJECT_MANAGER' },
  { label: 'Site Engineer', email: 'engineer@buildcore.com', password: 'Engineer@123', role: 'SITE_ENGINEER' },
  { label: 'Site Supervisor', email: 'supervisor@buildcore.com', password: 'Supervisor@123', role: 'SITE_SUPERVISOR' },
  { label: 'Contractor', email: 'contractor@buildcore.com', password: 'Contractor@123', role: 'CONTRACTOR' },
  { label: 'Procurement Mgr', email: 'procurement@buildcore.com', password: 'Procurement@123', role: 'PROCUREMENT_MANAGER' },
  { label: 'Client Owner', email: 'client@buildcore.com', password: 'Client@123', role: 'CLIENT' },
];

export function LandingLoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('companyadmin@buildcore.com');
  const [password, setPassword] = useState('CompanyAdmin@123');
  const [companyName, setCompanyName] = useState('');
  const [code, setCode] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [adminName, setAdminName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register-company';
      const payload = mode === 'login' ? { email, password } : { companyName, code, city, adminName, email, password };
      const res = await api.post(endpoint, payload);
      const { user, accessToken, refreshToken } = res.data.data;
      dispatch(setSession({ user, accessToken, refreshToken }));
      navigate(ROLE_ROUTES[user.role] || '/company-admin');
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (acc: (typeof DEMO_ACCOUNTS)[number]) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email: acc.email, password: acc.password });
      const { user, accessToken, refreshToken } = res.data.data;
      dispatch(setSession({ user, accessToken, refreshToken }));
      navigate(ROLE_ROUTES[user.role] || '/');
    } catch {
      setError('Demo login failed. Verify backend port 8093.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <main className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-12">
        <section className="space-y-8 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-300">
            <HardHat className="h-3.5 w-3.5" /> Multi-Company Construction Lifecycle ERP (45 Collections)
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            From Site Excavation to <span className="text-orange-400">Handover &amp; Finance Control</span>
          </h1>
          <p className="max-w-2xl text-base text-slate-300">
            Execute construction projects across multi-site hierarchies with strict tenant isolation, prerequisite-locked
            task dependencies, DPR approvals, atomic warehouse GRN inventory, quality/safety compliance, and client GST portals.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Building2, title: 'Multi-Tenant Isolation', desc: 'Company-scoped MongoDB queries isolate projects, payroll, and budgets strictly per organization.' },
              { icon: ClipboardList, title: 'Task DAG & DPR Governance', desc: 'Prerequisite task locking prevents out-of-order completion; failed inspections auto-create corrective tasks.' },
              { icon: PackageCheck, title: 'Zero-Negative Materials', desc: 'Material requests -> PO -> Goods Receipt increments inventory & generates supplier bills atomically.' },
              { icon: ShieldAlert, title: 'Live Budget & Safety', desc: 'Real-time budget overrun alerts, incident reporting, worker wages, and HMAC payment verification.' },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-slate-800 bg-navy-900/70 p-4">
                <f.icon className="mb-2 h-5 w-5 text-orange-400" />
                <h3 className="text-sm font-semibold text-white">{f.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-navy-900/60 p-4 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Apex Infrastructure Tenant Seeded</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Socket.IO Real-Time Site Alerts</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-400" /> Swagger OpenAPI `/api-docs`</span>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-navy-900 p-6 shadow-2xl">
            <div className="mb-5 flex rounded-lg bg-slate-950 p-1">
              <button type="button" onClick={() => setMode('login')} className={`flex-1 rounded-md py-2 text-xs font-semibold ${mode === 'login' ? 'bg-orange-600 text-white' : 'text-slate-400'}`}>
                Workspace Login
              </button>
              <button type="button" onClick={() => setMode('register')} className={`flex-1 rounded-md py-2 text-xs font-semibold ${mode === 'register' ? 'bg-orange-600 text-white' : 'text-slate-400'}`}>
                Onboard Company
              </button>
            </div>

            {error && <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'register' && (
                <>
                  <input required placeholder="Company Legal Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
                  <div className="grid grid-cols-2 gap-2">
                    <input required placeholder="Tenant Code (APEX2)" value={code} onChange={(e) => setCode(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
                    <input required placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
                  </div>
                  <input required placeholder="Company Admin Name" value={adminName} onChange={(e) => setAdminName(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white" />
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Work Email</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">Password</label>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white" />
              </div>

              <button disabled={loading} type="submit" className="w-full rounded-lg bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-50">
                {loading ? 'Authenticating...' : mode === 'login' ? 'Sign In to BUILDCORE' : 'Create Construction Tenant'}
              </button>
            </form>

            <div className="mt-5 border-t border-slate-800 pt-4">
              <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                1-Click Role Demo Dashboards (All 8 Roles)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button key={acc.email} type="button" disabled={loading} onClick={() => quickLogin(acc)} className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-left text-xs hover:border-orange-500 hover:bg-slate-800">
                    <div className="font-semibold text-white">{acc.label}</div>
                    <div className="truncate text-[10px] text-slate-400">{acc.email}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
