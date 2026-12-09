# BUILDCORE — Enterprise Construction Project Management ERP

Full-stack, multi-tenant Construction Lifecycle ERP built with **React + TypeScript + Tailwind CSS + Vite** and **Node.js + Express + MongoDB (Mongoose, 45 Domain Collections) + Socket.IO + JWT RBAC**.

## Key Enterprise Capabilities
- **8 Role-Specific Portals:** `SUPER_ADMIN`, `COMPANY_ADMIN`, `PROJECT_MANAGER`, `SITE_ENGINEER`, `SITE_SUPERVISOR`, `CONTRACTOR`, `PROCUREMENT_MANAGER`, and `CLIENT`
- **Multi-Tenant Isolation:** Every non-SuperAdmin query and mutation strictly filters by `companyId` (validated against `Apex Infrastructure Ltd` and `Beta Urban Builders`)
- **Scheduling & Task DAG Enforcement:** Blocks task completion (`409 Conflict`) when prerequisite `TaskDependency` tasks remain incomplete
- **Quality & Safety Automation:** Failed `QualityInspection` automatically creates a high-priority corrective `Task`; High/Critical safety incidents flag `ProjectSite.safetyStatus`
- **Procurement & Zero-Negative Inventory:** Engineer Material Request -> PM Approval -> Purchase Order -> Atomic Goods Receipt (`GRN`) + automatic supplier invoice creation + negative stock guard
- **Finance, Contractor Billing & Payments:** Planned vs Actual expense ledger with overrun notifications, subcontractor billing, CSV project report export, and HMAC-SHA256 payment verification
- **Swagger / OpenAPI:** Live docs at `http://localhost:8093/api-docs/`

## Quick Start
1. Install packages:
   - `cd backend && npm install`
   - `cd ../frontend && npm install`
2. Run backend (`http://localhost:8093`):
   - `cd backend && npm run dev`
3. Run frontend (`http://localhost:5181`):
   - `cd frontend && npm run dev`

## Seeded Demo Credentials
- **Super Admin:** `superadmin@buildcore.com` / `SuperAdmin@123`
- **Company Admin (Apex):** `companyadmin@buildcore.com` / `CompanyAdmin@123`
- **Project Manager:** `pm@buildcore.com` / `Manager@123`
- **Site Engineer:** `engineer@buildcore.com` / `Engineer@123`
- **Site Supervisor:** `supervisor@buildcore.com` / `Supervisor@123`
- **Contractor:** `contractor@buildcore.com` / `Contractor@123`
- **Procurement Manager:** `procurement@buildcore.com` / `Procurement@123`
- **Client Owner:** `client@buildcore.com` / `Client@123`
- **Second Tenant Admin (Isolation Test):** `betaadmin@buildcore.com` / `BetaAdmin@123`
