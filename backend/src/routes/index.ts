import { Router } from 'express';
import { UserRole } from '../constants/enums';
import * as ctrl from '../controllers/buildcoreController';
import { authenticate, authorize } from '../middlewares/authMiddleware';

const router = Router();

router.get('/health', ctrl.health);
router.post('/auth/login', ctrl.login);
router.post('/auth/refresh', ctrl.refresh);
router.post('/auth/register-company', ctrl.registerCompany);

router.use(authenticate);

// Projects & Tasks (Tenant scoped)
router.get('/projects', ctrl.listProjectsAndTasks);
router.post('/projects', authorize(UserRole.COMPANY_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SUPER_ADMIN), ctrl.createProject);
router.post('/tasks', authorize(UserRole.COMPANY_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SITE_ENGINEER, UserRole.SUPER_ADMIN), ctrl.createTask);
router.patch('/tasks/:id/status', authorize(UserRole.COMPANY_ADMIN, UserRole.PROJECT_MANAGER, UserRole.SITE_ENGINEER, UserRole.SITE_SUPERVISOR, UserRole.SUPER_ADMIN), ctrl.updateTaskStatus);

// Workforce, Attendance & Equipment
router.get('/site/workforce', ctrl.siteWorkforceOverview);
router.post('/attendance', authorize(UserRole.SITE_SUPERVISOR, UserRole.SITE_ENGINEER, UserRole.PROJECT_MANAGER, UserRole.COMPANY_ADMIN), ctrl.markAttendance);
router.post('/equipment/assign', authorize(UserRole.SITE_SUPERVISOR, UserRole.PROCUREMENT_MANAGER, UserRole.PROJECT_MANAGER, UserRole.COMPANY_ADMIN), ctrl.assignEquipment);

// Daily Progress Reports, Quality & Safety
router.get('/dpr', ctrl.listDprs);
router.post('/dpr', authorize(UserRole.SITE_ENGINEER, UserRole.SITE_SUPERVISOR, UserRole.PROJECT_MANAGER), ctrl.createDpr);
router.patch('/dpr/:id/review', authorize(UserRole.PROJECT_MANAGER, UserRole.COMPANY_ADMIN, UserRole.SUPER_ADMIN), ctrl.reviewDpr);
router.get('/quality-safety', ctrl.qualityAndSafety);
router.post('/quality-inspections', authorize(UserRole.SITE_ENGINEER, UserRole.PROJECT_MANAGER, UserRole.COMPANY_ADMIN), ctrl.addQualityInspection);
router.post('/safety-incidents', authorize(UserRole.SITE_SUPERVISOR, UserRole.SITE_ENGINEER, UserRole.PROJECT_MANAGER, UserRole.COMPANY_ADMIN), ctrl.addSafetyIncident);

// Procurement & Inventory
router.get('/procurement/overview', ctrl.procurementOverview);
router.post('/material-requests', authorize(UserRole.SITE_ENGINEER, UserRole.SITE_SUPERVISOR, UserRole.PROJECT_MANAGER, UserRole.PROCUREMENT_MANAGER, UserRole.COMPANY_ADMIN), ctrl.createMaterialReq);
router.patch('/material-requests/:id/approve', authorize(UserRole.PROJECT_MANAGER, UserRole.COMPANY_ADMIN, UserRole.PROCUREMENT_MANAGER), ctrl.approveMaterialReq);
router.post('/purchase-orders', authorize(UserRole.PROCUREMENT_MANAGER, UserRole.COMPANY_ADMIN), ctrl.createPO);
router.post('/purchase-orders/:id/receive', authorize(UserRole.PROCUREMENT_MANAGER, UserRole.SITE_SUPERVISOR, UserRole.COMPANY_ADMIN), ctrl.receivePO);
router.post('/materials/issue', authorize(UserRole.PROCUREMENT_MANAGER, UserRole.SITE_SUPERVISOR, UserRole.SITE_ENGINEER), ctrl.issueMaterial);

// Finance, Contractor Billing & Razorpay Verification
router.get('/finance/overview', ctrl.financeOverview);
router.post('/expenses', authorize(UserRole.COMPANY_ADMIN, UserRole.PROJECT_MANAGER, UserRole.PROCUREMENT_MANAGER), ctrl.addExpense);
router.post('/contractor/bill', authorize(UserRole.CONTRACTOR, UserRole.PROJECT_MANAGER, UserRole.COMPANY_ADMIN), ctrl.submitContractorBill);
router.post('/invoices/client', authorize(UserRole.COMPANY_ADMIN, UserRole.PROJECT_MANAGER), ctrl.createClientInvoice);
router.post('/payments/verify', ctrl.verifyPayment);

// Analytics, Exports, Support & Notifications
router.get('/analytics', ctrl.analytics);
router.get('/reports/export-csv', authorize(UserRole.COMPANY_ADMIN, UserRole.PROJECT_MANAGER, UserRole.PROCUREMENT_MANAGER, UserRole.SUPER_ADMIN), ctrl.exportProjectsCsv);
router.get('/notifications', ctrl.notifications);
router.post('/notifications/read-all', ctrl.notifications);
router.get('/support/tickets', ctrl.supportTickets);
router.post('/support/tickets', ctrl.supportTickets);
router.post('/reviews', ctrl.submitReview);

// Super Admin Governance
router.get('/super-admin/governance', authorize(UserRole.SUPER_ADMIN), ctrl.superAdminGovernance);
router.patch('/super-admin/companies/:id', authorize(UserRole.SUPER_ADMIN), ctrl.toggleCompanyActive);

export default router;
