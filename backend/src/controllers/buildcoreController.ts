import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../constants/enums';
import { getCacheMode } from '../config/redis';
import { getDbMode } from '../config/database';
import { getExternalEmailStatus } from '../integrations/notificationService';
import { razorpayGateway } from '../integrations/razorpayService';
import { tenantScope } from '../middlewares/authMiddleware';
import {
  Attendance,
  AuditLog,
  Company,
  Contract,
  DailyProgressReport,
  Employee,
  Equipment,
  Expense,
  Inventory,
  InventoryTransaction,
  Invoice,
  Material,
  MaterialRequest,
  Milestone,
  Notification,
  Payment,
  Project,
  ProjectBudget,
  ProjectSite,
  PurchaseOrder,
  QualityInspection,
  Review,
  SafetyIncident,
  Subcontract,
  Supplier,
  SupportTicket,
  Task,
  TaskDependency,
  User,
  Warehouse,
  Worker,
} from '../models';
import * as authProjService from '../services/authProjectService';
import * as execInvService from '../services/executionInventoryService';
import * as finService from '../services/financeAnalyticsService';

export function health(_req: Request, res: Response) {
  res.json({
    success: true,
    service: 'BUILDCORE Enterprise Construction API',
    databaseMode: getDbMode(),
    cacheMode: getCacheMode(),
    paymentProvider: razorpayGateway.providerName,
    isPaymentSimulated: razorpayGateway.isSimulated,
    emailProvider: getExternalEmailStatus(),
  });
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await authProjService.login(req.body.email, req.body.password) }); } catch (e) { next(e); }
}
export async function refresh(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await authProjService.refresh(req.body.refreshToken) }); } catch (e) { next(e); }
}
export async function registerCompany(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await authProjService.registerCompany(req.body) }); } catch (e) { next(e); }
}

export async function listProjectsAndTasks(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = tenantScope(req.user!);
    const projFilter: Record<string, unknown> = { ...scope, isDeleted: false };
    if (req.user!.role === UserRole.CLIENT && req.user!.clientId) {
      projFilter.clientId = req.user!.clientId;
      projFilter.clientVisible = true;
    }
    const projects = await Project.find(projFilter).populate('projectManagerId', 'fullName email').sort({ createdAt: -1 }).lean();
    const projectIds = projects.map((p) => p._id);
    const [tasks, milestones, deps, sites] = await Promise.all([
      Task.find({ projectId: { $in: projectIds } }).populate('assignedToId', 'fullName role').sort({ createdAt: -1 }).lean(),
      Milestone.find({ projectId: { $in: projectIds } }).sort({ sequenceNo: 1 }).lean(),
      TaskDependency.find({ taskId: { $in: (await Task.find({ projectId: { $in: projectIds } }).select('_id')).map((t) => t._id) } }).lean(),
      ProjectSite.find({ projectId: { $in: projectIds } }).lean(),
    ]);
    res.json({ success: true, data: { projects, tasks, milestones, dependencies: deps, sites } });
  } catch (e) { next(e); }
}

export async function createProject(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await authProjService.createProject(req.user!, req.body) }); } catch (e) { next(e); }
}

export async function createTask(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await authProjService.createTask(req.user!, req.body) }); } catch (e) { next(e); }
}

export async function updateTaskStatus(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await authProjService.updateTaskStatus(req.user!, String(req.params.id), req.body.status) }); } catch (e) { next(e); }
}

export async function siteWorkforceOverview(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = tenantScope(req.user!);
    const [workers, attendance, equipment, employees, users] = await Promise.all([
      Worker.find(scope).lean(),
      Attendance.find(scope).populate('workerId', 'fullName workerCode tradeSkill').sort({ createdAt: -1 }).limit(25).lean(),
      Equipment.find(scope).lean(),
      Employee.find(scope).populate('userId', 'fullName email role').lean(),
      User.find(scope).select('fullName email role status').lean(),
    ]);
    res.json({ success: true, data: { workers, attendance, equipment, employees, users } });
  } catch (e) { next(e); }
}

export async function markAttendance(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await execInvService.recordAttendance(req.user!, req.body) }); } catch (e) { next(e); }
}

export async function assignEquipment(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await execInvService.assignEquipment(req.user!, req.body) }); } catch (e) { next(e); }
}

export async function listDprs(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = tenantScope(req.user!);
    const data = await DailyProgressReport.find(scope)
      .populate('projectId', 'code name')
      .populate('submittedBy', 'fullName role')
      .sort({ createdAt: -1 }).lean();
    res.json({ success: true, data });
  } catch (e) { next(e); }
}

export async function createDpr(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await execInvService.submitDpr(req.user!, req.body) }); } catch (e) { next(e); }
}

export async function reviewDpr(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await execInvService.reviewDpr(req.user!, String(req.params.id), req.body.status, req.body.remarks) }); } catch (e) { next(e); }
}

export async function qualityAndSafety(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = tenantScope(req.user!);
    const [qualityInspections, safetyIncidents] = await Promise.all([
      QualityInspection.find(scope).populate('projectId', 'code name').sort({ createdAt: -1 }).lean(),
      SafetyIncident.find(scope).populate('projectId', 'code name').sort({ createdAt: -1 }).lean(),
    ]);
    res.json({ success: true, data: { qualityInspections, safetyIncidents } });
  } catch (e) { next(e); }
}

export async function addQualityInspection(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await execInvService.createQualityInspection(req.user!, req.body) }); } catch (e) { next(e); }
}

export async function addSafetyIncident(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await execInvService.reportSafetyIncident(req.user!, req.body) }); } catch (e) { next(e); }
}

export async function procurementOverview(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = tenantScope(req.user!);
    const [materials, warehouses, inventory, transactions, requests, purchaseOrders, suppliers] = await Promise.all([
      Material.find(scope).lean(),
      Warehouse.find(scope).lean(),
      Inventory.find(scope).populate('materialId').populate('warehouseId', 'name').lean(),
      InventoryTransaction.find(scope).populate('materialId', 'name sku').sort({ createdAt: -1 }).limit(20).lean(),
      MaterialRequest.find(scope).populate('materialId', 'name sku').populate('projectId', 'code name').sort({ createdAt: -1 }).lean(),
      PurchaseOrder.find(scope).populate('materialId', 'name').populate('supplierId', 'name').sort({ createdAt: -1 }).lean(),
      Supplier.find(scope).lean(),
    ]);
    res.json({ success: true, data: { materials, warehouses, inventory, transactions, requests, purchaseOrders, suppliers } });
  } catch (e) { next(e); }
}

export async function createMaterialReq(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await execInvService.createMaterialRequest(req.user!, req.body) }); } catch (e) { next(e); }
}
export async function approveMaterialReq(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await execInvService.approveMaterialRequest(req.user!, String(req.params.id)) }); } catch (e) { next(e); }
}
export async function createPO(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await execInvService.generatePurchaseOrder(req.user!, req.body) }); } catch (e) { next(e); }
}
export async function receivePO(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await execInvService.receivePurchaseOrderGoods(req.user!, String(req.params.id), req.body.remarks) }); } catch (e) { next(e); }
}
export async function issueMaterial(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await execInvService.issueOrConsumeMaterial(req.user!, req.body) }); } catch (e) { next(e); }
}

export async function financeOverview(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = tenantScope(req.user!);
    const invFilter: Record<string, unknown> = { ...scope };
    if (req.user!.role === UserRole.CLIENT && req.user!.clientId) {
      invFilter.clientId = req.user!.clientId;
      invFilter.invoiceType = 'CLIENT_BILLING';
    }
    const [budgets, expenses, invoices, payments, contracts, subcontracts] = await Promise.all([
      ProjectBudget.find(scope).populate('projectId', 'code name').lean(),
      Expense.find(scope).populate('projectId', 'code name').sort({ createdAt: -1 }).lean(),
      Invoice.find(invFilter).populate('projectId', 'code name').sort({ createdAt: -1 }).lean(),
      Payment.find(scope).sort({ createdAt: -1 }).lean(),
      Contract.find(scope).populate('contractorId', 'companyName').populate('projectId', 'code name').lean(),
      Subcontract.find(scope).sort({ createdAt: -1 }).limit(15).lean(),
    ]);
    res.json({ success: true, data: { budgets, expenses, invoices, payments, contracts, subcontracts } });
  } catch (e) { next(e); }
}

export async function addExpense(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await finService.recordProjectExpense(req.user!, req.body) }); } catch (e) { next(e); }
}
export async function submitContractorBill(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await finService.submitContractorBilling(req.user!, req.body) }); } catch (e) { next(e); }
}
export async function createClientInvoice(req: Request, res: Response, next: NextFunction) {
  try { res.status(201).json({ success: true, data: await finService.generateClientInvoice(req.user!, req.body) }); } catch (e) { next(e); }
}
export async function verifyPayment(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await finService.verifyPaymentSignature(req.user!, req.body) }); } catch (e) { next(e); }
}

export async function analytics(req: Request, res: Response, next: NextFunction) {
  try { res.json({ success: true, data: await finService.getAnalytics(req.user!) }); } catch (e) { next(e); }
}

export async function exportProjectsCsv(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = tenantScope(req.user!);
    const projects = await Project.find(scope).lean();
    const lines = ['Code,Name,Category,Location,BudgetINR,ProgressPct,Status'];
    for (const p of projects) {
      lines.push(`${p.code},"${p.name}",${p.category},"${p.location}",${p.totalBudget},${p.progressPercent},${p.status}`);
    }
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="buildcore-projects.csv"');
    res.send(lines.join('\n'));
  } catch (e) { next(e); }
}

export async function notifications(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.method === 'POST') {
      await Notification.updateMany({ userId: req.user!.id, isRead: false }, { isRead: true });
      res.json({ success: true });
      return;
    }
    res.json({ success: true, data: await Notification.find({ userId: req.user!.id }).sort({ createdAt: -1 }).limit(25).lean() });
  } catch (e) { next(e); }
}

export async function supportTickets(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = tenantScope(req.user!);
    if (req.method === 'POST') {
      const t = await SupportTicket.create({ ...scope, createdBy: req.user!.id, ticketNumber: `BC-TKT-${Date.now().toString().slice(-6)}`, ...req.body });
      res.status(201).json({ success: true, data: t });
      return;
    }
    res.json({ success: true, data: await SupportTicket.find(scope).sort({ createdAt: -1 }).lean() });
  } catch (e) { next(e); }
}

export async function submitReview(req: Request, res: Response, next: NextFunction) {
  try {
    const scope = tenantScope(req.user!);
    const rev = await Review.create({ ...scope, authorId: req.user!.id, ...req.body });
    res.status(201).json({ success: true, data: rev });
  } catch (e) { next(e); }
}

export async function superAdminGovernance(_req: Request, res: Response, next: NextFunction) {
  try {
    const [companies, users, auditLogs] = await Promise.all([
      Company.find().sort({ createdAt: -1 }).lean(),
      User.find().select('-passwordHash -refreshTokens').populate('companyId', 'name code').sort({ createdAt: -1 }).lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(30).lean(),
    ]);
    res.json({ success: true, data: { companies, users, auditLogs } });
  } catch (e) { next(e); }
}

export async function toggleCompanyActive(req: Request, res: Response, next: NextFunction) {
  try {
    const comp = await Company.findByIdAndUpdate(String(req.params.id), { isActive: req.body.isActive }, { new: true });
    res.json({ success: true, data: comp });
  } catch (e) { next(e); }
}
