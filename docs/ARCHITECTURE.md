# BUILDCORE — System Architecture & Role Matrix

## 1. Platform Topology
- **Frontend (`frontend/`, port `5181`):** React 18, TypeScript, Vite, Tailwind CSS (Navy `#0f172a` & Construction Orange `#f97316`), Redux Toolkit, TanStack React Query, React Router v7, Recharts, Socket.IO Client.
- **Backend (`backend/`, port `8093`):** Node.js, Express, TypeScript, Mongoose (45 domain collections), JWT access/refresh tokens, Helmet, express-rate-limit, Swagger UI (`/api-docs`), Socket.IO real-time channels.
- **Multi-Tenant Isolation:** Every tenant-scoped resource stores `companyId`. Middleware/services enforce `companyId === req.user.companyId` for all roles except `SUPER_ADMIN`. Clients only view projects assigned to their `Client` account.

## 2. Role-Permission Matrix (8 Portals)
1. `SUPER_ADMIN` (`/super-admin`): Multi-company onboarding, subscription plans, activate/suspend companies, platform KPIs & audit logs.
2. `COMPANY_ADMIN` (`/company-admin`): Company profile, projects, branches, sites, employees, contractors, suppliers, budget & expense oversight.
3. `PROJECT_MANAGER` (`/project-manager`): Milestones, task DAG dependencies, Kanban/Gantt status, DPR review/approval, material request approvals, budget variance & profitability.
4. `SITE_ENGINEER` (`/site-engineer`): Quality inspections (`PASSED`/`FAILED` -> auto-creates corrective task), material requests, daily technical notes & progress updates.
5. `SITE_SUPERVISOR` (`/site-supervisor`): Workforce attendance (`PRESENT`/`ABSENT`/`HALF_DAY`/`OVERTIME`), safety inspections & incident logging, equipment usage, DPR creation.
6. `CONTRACTOR` (`/contractor`): Assigned contracts, subcontract progress completion, work bills & payment request submissions.
7. `PROCUREMENT_MANAGER` (`/procurement`): Material catalog, multi-warehouse inventory, PO generation, Goods Receipt (`GRN` atomic stock increment), inter-site stock transfers, supplier invoices & equipment registry.
8. `CLIENT` (`/client`): Client-scoped project dashboard, milestones, approved DPR summaries, GST invoices, Razorpay/HMAC payment verification, feedback & support tickets.

## 3. Data & Security Controls
- Passwords hashed with `bcryptjs` (cost factor 10).
- Zero-negative stock invariant in `Inventory` + immutable `InventoryTransaction` audit trail.
- Prerequisite enforcement via `TaskDependency` prevents closing blocked tasks.
- HMAC-SHA256 payment verification prevents forged frontend payment confirmation.
