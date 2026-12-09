import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider, useSelector } from 'react-redux';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { CompanyAdminPortalPage } from './pages/CompanyAdminPortalPage';
import { ContractorPortalPage } from './pages/ContractorPortalPage';
import { LandingLoginPage } from './pages/LandingLoginPage';
import { ProcurementPortalPage } from './pages/ProcurementPortalPage';
import { ProjectManagerPortalPage } from './pages/ProjectManagerPortalPage';
import { SiteEngineerPortalPage } from './pages/SiteEngineerPortalPage';
import { SiteSupervisorPortalPage } from './pages/SiteSupervisorPortalPage';
import { SuperAdminPortalPage } from './pages/SuperAdminPortalPage';
import { RootState, store, UserRole } from './store';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function RoleGuard({ allowed, children }: { allowed: UserRole[]; children: JSX.Element }) {
  const user = useSelector((s: RootState) => s.auth.user);
  if (!user || !allowed.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingLoginPage />} />
      <Route path="/super-admin" element={<RoleGuard allowed={['SUPER_ADMIN']}><SuperAdminPortalPage /></RoleGuard>} />
      <Route path="/company-admin" element={<RoleGuard allowed={['COMPANY_ADMIN', 'SUPER_ADMIN']}><CompanyAdminPortalPage /></RoleGuard>} />
      <Route path="/project-manager" element={<RoleGuard allowed={['PROJECT_MANAGER', 'COMPANY_ADMIN', 'SUPER_ADMIN']}><ProjectManagerPortalPage /></RoleGuard>} />
      <Route path="/site-engineer" element={<RoleGuard allowed={['SITE_ENGINEER', 'PROJECT_MANAGER', 'COMPANY_ADMIN', 'SUPER_ADMIN']}><SiteEngineerPortalPage /></RoleGuard>} />
      <Route path="/site-supervisor" element={<RoleGuard allowed={['SITE_SUPERVISOR', 'PROJECT_MANAGER', 'COMPANY_ADMIN', 'SUPER_ADMIN']}><SiteSupervisorPortalPage /></RoleGuard>} />
      <Route path="/contractor" element={<RoleGuard allowed={['CONTRACTOR', 'COMPANY_ADMIN', 'SUPER_ADMIN']}><ContractorPortalPage /></RoleGuard>} />
      <Route path="/procurement" element={<RoleGuard allowed={['PROCUREMENT_MANAGER', 'COMPANY_ADMIN', 'SUPER_ADMIN']}><ProcurementPortalPage /></RoleGuard>} />
      <Route path="/client" element={<RoleGuard allowed={['CLIENT', 'SUPER_ADMIN']}><ClientPortalPage /></RoleGuard>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  );
}

export default App;
