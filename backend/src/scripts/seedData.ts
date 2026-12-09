import bcrypt from 'bcryptjs';
import {
  AccountStatus,
  AttendanceStatus,
  DprStatus,
  InspectionResult,
  PaymentStatus,
  ProjectCategory,
  ProjectStatus,
  TaskStatus,
  UserRole,
} from '../constants/enums';
import { razorpayGateway } from '../integrations/razorpayService';
import {
  Attendance,
  AuditLog,
  Branch,
  Client,
  Company,
  Contract,
  Contractor,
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
  Permission,
  Project,
  ProjectBudget,
  ProjectMember,
  ProjectSite,
  PurchaseOrder,
  QualityInspection,
  Role,
  SafetyIncident,
  Supplier,
  SupportTicket,
  SystemSetting,
  Task,
  TaskDependency,
  User,
  Warehouse,
  Worker,
} from '../models';

export async function seedBuildcoreData() {
  if ((await Company.countDocuments()) > 0) return;

  for (const r of Object.values(UserRole)) {
    await Role.create({ name: r, description: `${r} workspace role` });
    await Permission.create({ roleName: r, module: 'CORE', actions: ['READ', r === UserRole.CLIENT ? 'VIEW_ASSIGNED' : 'EXECUTE'] });
  }

  const [apex, beta] = await Promise.all([
    Company.create({ name: 'Apex Infrastructure Ltd', code: 'APEX', city: 'Hyderabad', email: 'info@apexinfra.demo', gstin: '36AABCA1234F1Z5' }),
    Company.create({ name: 'Beta Urban Builders', code: 'BETA', city: 'Bengaluru', email: 'ops@betabuilders.demo', gstin: '29AABCB5678G1Z1' }),
  ]);

  const [apexBranch, betaBranch] = await Promise.all([
    Branch.create({ companyId: apex._id, name: 'Hyderabad South HQ', code: 'HYD-HQ', city: 'Hyderabad' }),
    Branch.create({ companyId: beta._id, name: 'Bengaluru East Branch', code: 'BLR-EB', city: 'Bengaluru' }),
  ]);

  const hash = (pw: string) => bcrypt.hashSync(pw, 10);

  const clientProfile = await Client.create({
    companyId: apex._id,
    name: 'Meera Kapoor (Prestige Realty)',
    organization: 'Prestige Commercial Trust',
    email: 'client@buildcore.com',
    phone: '9849011223',
  });

  const users = await User.create([
    { fullName: 'Vikram Nair', email: 'superadmin@buildcore.com', passwordHash: hash('SuperAdmin@123'), role: UserRole.SUPER_ADMIN, status: AccountStatus.ACTIVE },
    { companyId: apex._id, branchId: apexBranch._id, fullName: 'Rohan Malhotra', email: 'companyadmin@buildcore.com', passwordHash: hash('CompanyAdmin@123'), role: UserRole.COMPANY_ADMIN, status: AccountStatus.ACTIVE },
    { companyId: apex._id, branchId: apexBranch._id, fullName: 'Ananya Verma', email: 'pm@buildcore.com', passwordHash: hash('Manager@123'), role: UserRole.PROJECT_MANAGER, status: AccountStatus.ACTIVE },
    { companyId: apex._id, branchId: apexBranch._id, fullName: 'Karthik Reddy', email: 'engineer@buildcore.com', passwordHash: hash('Engineer@123'), role: UserRole.SITE_ENGINEER, status: AccountStatus.ACTIVE },
    { companyId: apex._id, branchId: apexBranch._id, fullName: 'Suresh Yadav', email: 'supervisor@buildcore.com', passwordHash: hash('Supervisor@123'), role: UserRole.SITE_SUPERVISOR, status: AccountStatus.ACTIVE },
    { companyId: apex._id, branchId: apexBranch._id, fullName: 'Deccan Steel Erectors', email: 'contractor@buildcore.com', passwordHash: hash('Contractor@123'), role: UserRole.CONTRACTOR, status: AccountStatus.ACTIVE },
    { companyId: apex._id, branchId: apexBranch._id, fullName: 'Priya Menon', email: 'procurement@buildcore.com', passwordHash: hash('Procurement@123'), role: UserRole.PROCUREMENT_MANAGER, status: AccountStatus.ACTIVE },
    { companyId: apex._id, branchId: apexBranch._id, clientId: clientProfile._id, fullName: 'Meera Kapoor', email: 'client@buildcore.com', passwordHash: hash('Client@123'), role: UserRole.CLIENT, status: AccountStatus.ACTIVE },
    { companyId: beta._id, branchId: betaBranch._id, fullName: 'Beta Tenant Admin', email: 'betaadmin@buildcore.com', passwordHash: hash('BetaAdmin@123'), role: UserRole.COMPANY_ADMIN, status: AccountStatus.ACTIVE },
  ]);

  const [superAdmin, compAdmin, pm, eng, sup, ctrUser, proc, clientUser, betaAdmin] = users;
  clientProfile.userId = clientUser._id;
  await clientProfile.save();

  await Employee.create([
    { companyId: apex._id, userId: pm._id, employeeCode: 'EMP-101', department: 'Project Delivery', designation: 'Senior Project Manager', monthlySalary: 145000, branchId: apexBranch._id },
    { companyId: apex._id, userId: eng._id, employeeCode: 'EMP-102', department: 'Structural QA', designation: 'Lead Site Engineer', monthlySalary: 95000, branchId: apexBranch._id },
  ]);

  const [proj1, proj2, betaProj] = await Project.create([
    {
      companyId: apex._id, branchId: apexBranch._id, clientId: clientProfile._id, projectManagerId: pm._id,
      code: 'BC-HYD-01', name: 'Skyline IT Tower Phase II', category: ProjectCategory.COMMERCIAL,
      location: 'Financial District, Hyderabad', totalBudget: 45000000, areaSqFt: 185000, floorsCount: 18,
      progressPercent: 48, status: ProjectStatus.IN_PROGRESS, startDate: new Date(Date.now() - 45 * 86400000),
    },
    {
      companyId: apex._id, branchId: apexBranch._id, clientId: clientProfile._id, projectManagerId: pm._id,
      code: 'BC-HYD-02', name: 'Outer Ring Logistics Park', category: ProjectCategory.INDUSTRIAL,
      location: 'Shamshabad, Hyderabad', totalBudget: 28000000, areaSqFt: 110000, floorsCount: 3,
      progressPercent: 25, status: ProjectStatus.IN_PROGRESS, startDate: new Date(Date.now() - 15 * 86400000),
    },
    {
      companyId: beta._id, branchId: betaBranch._id, projectManagerId: betaAdmin._id,
      code: 'BETA-BLR-99', name: 'Whitefield Metro Mall', category: ProjectCategory.COMMERCIAL,
      location: 'Whitefield, Bengaluru', totalBudget: 62000000, progressPercent: 60, status: ProjectStatus.IN_PROGRESS,
    },
  ]);

  const site1 = await ProjectSite.create({
    companyId: apex._id, projectId: proj1._id, name: 'Tower A Core & Basement Zone',
    address: 'Plot 14, Financial District', siteEngineerId: eng._id, siteSupervisorId: sup._id, progressPercent: 52,
  });

  await ProjectMember.create([
    { companyId: apex._id, projectId: proj1._id, userId: pm._id, assignedRole: 'PROJECT_MANAGER' },
    { companyId: apex._id, projectId: proj1._id, userId: eng._id, assignedRole: 'SITE_ENGINEER' },
    { companyId: apex._id, projectId: proj1._id, userId: sup._id, assignedRole: 'SITE_SUPERVISOR' },
  ]);

  const ms = await Milestone.create([
    { companyId: apex._id, projectId: proj1._id, sequenceNo: 1, title: 'Excavation & Piling Foundation', completionPercent: 100, status: 'COMPLETED', clientApproved: true },
    { companyId: apex._id, projectId: proj1._id, sequenceNo: 2, title: 'Basement Retaining Walls & Raft Slab', completionPercent: 80, status: 'IN_PROGRESS' },
    { companyId: apex._id, projectId: proj1._id, sequenceNo: 3, title: 'Core RCC Superstructure (Floors 1-10)', completionPercent: 20, status: 'IN_PROGRESS' },
  ]);

  const task1 = await Task.create({
    companyId: apex._id, projectId: proj1._id, siteId: site1._id, milestoneId: ms[0]._id, assignedToId: eng._id,
    title: 'Raft Slab Rebar & Grade M40 Pour', priority: 'HIGH', status: TaskStatus.COMPLETED, progressPercent: 100,
  });
  const task2 = await Task.create({
    companyId: apex._id, projectId: proj1._id, siteId: site1._id, milestoneId: ms[1]._id, assignedToId: eng._id,
    title: 'Post-Tension Slab Curing & Formwork Strip', priority: 'HIGH', status: TaskStatus.IN_PROGRESS, progressPercent: 60,
  });
  const task3 = await Task.create({
    companyId: apex._id, projectId: proj1._id, siteId: site1._id, milestoneId: ms[2]._id, assignedToId: sup._id,
    title: 'Level 2 Column Shutter Alignment (Depends on Curing)', priority: 'CRITICAL', status: TaskStatus.TODO, progressPercent: 0,
  });
  await TaskDependency.create({ companyId: apex._id, taskId: task3._id, dependsOnTaskId: task2._id });

  const workers = await Worker.create([
    { companyId: apex._id, projectId: proj1._id, siteId: site1._id, workerCode: 'WRK-01', fullName: 'Raju Kumhar', tradeSkill: 'Bar Bender', dailyWage: 950 },
    { companyId: apex._id, projectId: proj1._id, siteId: site1._id, workerCode: 'WRK-02', fullName: 'Mahesh Naik', tradeSkill: 'Senior Mason', dailyWage: 1100 },
    { companyId: apex._id, projectId: proj1._id, siteId: site1._id, workerCode: 'WRK-03', fullName: 'Imran Ansari', tradeSkill: 'Crane Rigger', dailyWage: 1050 },
  ]);

  await Attendance.create({
    companyId: apex._id, projectId: proj1._id, siteId: site1._id, workerId: workers[0]._id,
    date: new Date().toISOString().slice(0, 10), status: AttendanceStatus.PRESENT, overtimeHours: 2, wageEarned: 1188, recordedBy: sup._id,
  });

  const contractor = await Contractor.create({
    companyId: apex._id, userId: ctrUser._id, companyName: 'Deccan Steel Erectors Pvt Ltd',
    contactPerson: 'Srinivas Rao', email: 'contractor@buildcore.com', specialty: 'Structural Steel & RCC', licenseNumber: 'LIC-TG-8821',
  });
  await Contract.create({
    companyId: apex._id, projectId: proj1._id, contractorId: contractor._id,
    contractNumber: 'CTR-HYD-401', workCategory: 'Structural Steel & Formwork', contractAmount: 8500000, paidAmount: 3200000, completionPercent: 45,
  });

  const supplier = await Supplier.create({ companyId: apex._id, name: 'UltraTech & Jindal Infra Supply', contactPerson: 'Arjun Gupta', email: 'orders@infrasupply.demo', gstin: '36AABCU9988K1Z2' });
  const wh = await Warehouse.create({ companyId: apex._id, name: 'Hyderabad Central Yard', location: 'Patancheru Depot', managerId: proc._id });
  const mats = await Material.create([
    { companyId: apex._id, sku: 'MAT-CEM-53', qrPayload: 'BC:MAT-CEM-53', name: 'OPC 53 Grade Cement (50kg)', category: 'Cement', unit: 'Bags', unitPrice: 410, minStockLevel: 100, supplierId: supplier._id },
    { companyId: apex._id, sku: 'MAT-STL-16', qrPayload: 'BC:MAT-STL-16', name: 'Fe-550D TMT Steel Bar 16mm', category: 'Steel', unit: 'MT', unitPrice: 64500, minStockLevel: 10, supplierId: supplier._id },
    { companyId: apex._id, sku: 'MAT-PPE-01', qrPayload: 'BC:MAT-PPE-01', name: 'EN397 Safety Helmet & Harness Kit', category: 'Safety equipment', unit: 'Kits', unitPrice: 1250, minStockLevel: 20, supplierId: supplier._id },
  ]);

  await Inventory.create([
    { companyId: apex._id, materialId: mats[0]._id, warehouseId: wh._id, availableQty: 850, reservedQty: 50 },
    { companyId: apex._id, materialId: mats[1]._id, warehouseId: wh._id, availableQty: 42, reservedQty: 4 },
    { companyId: apex._id, materialId: mats[2]._id, warehouseId: wh._id, availableQty: 95, reservedQty: 0 },
  ]);
  await InventoryTransaction.create({
    companyId: apex._id, materialId: mats[0]._id, warehouseId: wh._id, projectId: proj1._id,
    movementType: 'GOODS_RECEIPT', qtyDelta: 850, balanceAfter: 850, referenceCode: 'OPENING-STOCK', actorId: proc._id,
  });

  await MaterialRequest.create({
    companyId: apex._id, projectId: proj1._id, materialId: mats[0]._id, requestedBy: eng._id,
    quantity: 300, urgency: 'HIGH', notes: 'Level 3 slab pour cement batch',
  });

  await PurchaseOrder.create({
    companyId: apex._id, poNumber: 'PO-2026-011', supplierId: supplier._id, materialId: mats[1]._id, warehouseId: wh._id,
    quantity: 12, totalCost: 774000, createdBy: proc._id,
  });

  await Equipment.create([
    { companyId: apex._id, equipmentCode: 'EQ-CRN-01', name: 'Liebherr 12T Tower Crane', category: 'Cranes', ownershipType: 'RENTED', hourlyRate: 4200, status: 'ALLOCATED', operatingHours: 340 },
    { companyId: apex._id, equipmentCode: 'EQ-MIX-04', name: 'Schwing Transit Mixer 6m3', category: 'Concrete mixers', ownershipType: 'OWNED', hourlyRate: 1850, status: 'AVAILABLE', operatingHours: 512 },
  ]);

  await ProjectBudget.create([
    { companyId: apex._id, projectId: proj1._id, laborAllocated: 11250000, materialAllocated: 20250000, equipmentAllocated: 6750000, contractorAllocated: 6750000, totalAllocated: 45000000, approvedBy: compAdmin._id },
    { companyId: beta._id, projectId: betaProj._id, totalAllocated: 62000000, approvedBy: betaAdmin._id },
  ]);

  await Expense.create([
    { companyId: apex._id, projectId: proj1._id, category: 'MATERIALS', description: 'Foundation RCC & Steel batch 1', amount: 14250000, recordedBy: compAdmin._id },
    { companyId: apex._id, projectId: proj1._id, category: 'CONTRACTOR', description: 'Deccan Steel Stage 1 Mobilization', amount: 3200000, recordedBy: pm._id },
  ]);

  const invPaid = await Invoice.create({
    companyId: apex._id, projectId: proj1._id, clientId: clientProfile._id, invoiceNumber: 'BCINV-2026-001',
    invoiceType: 'CLIENT_BILLING', subtotal: 12000000, taxAmount: 2160000, totalAmount: 14160000, paymentStatus: PaymentStatus.PAID,
  });
  const invOpen = await Invoice.create({
    companyId: apex._id, projectId: proj1._id, clientId: clientProfile._id, invoiceNumber: 'BCINV-2026-002',
    invoiceType: 'CLIENT_BILLING', subtotal: 5000000, taxAmount: 900000, totalAmount: 5900000, paymentStatus: PaymentStatus.PENDING,
  });
  const openOrder = razorpayGateway.createOrder(invOpen.invoiceNumber, invOpen.totalAmount);
  await Payment.create([
    { companyId: apex._id, invoiceId: invPaid._id, projectId: proj1._id, payerId: clientUser._id, providerOrderId: 'order_bc_paid_01', providerPaymentId: 'pay_bc_paid_01', amount: 14160000, status: PaymentStatus.PAID, paidAt: new Date() },
    { companyId: apex._id, invoiceId: invOpen._id, projectId: proj1._id, providerOrderId: openOrder.providerOrderId, amount: 5900000, status: PaymentStatus.PENDING, isSimulated: openOrder.isSimulated },
  ]);

  await QualityInspection.create({
    companyId: apex._id, projectId: proj1._id, siteId: site1._id, inspectorId: eng._id,
    inspectionType: 'Raft Foundation Slump & Cube Test', checklistSummary: '40MPa concrete strength verified', result: InspectionResult.PASSED,
  });
  await SafetyIncident.create({
    companyId: apex._id, projectId: proj1._id, siteId: site1._id, reportedBy: sup._id,
    title: 'Scaffold guardrail loose at North Core', severity: 'MEDIUM', description: 'Locking pin tightened immediately', correctiveAction: 'Inspected all bay pins', status: 'RESOLVED',
  });
  await DailyProgressReport.create({
    companyId: apex._id, projectId: proj1._id, siteId: site1._id, submittedBy: sup._id,
    reportDate: new Date().toISOString().slice(0, 10), workforceCount: 44, workCompleted: '420 sq.m slab shuttering & reinforcement tied', status: DprStatus.SUBMITTED,
  });

  await SupportTicket.create({
    companyId: apex._id, projectId: proj1._id, createdBy: clientUser._id,
    ticketNumber: 'BC-TKT-1001', subject: 'Request weekly drone facade photos', description: 'Please attach aerial photos in Milestone 2 update.',
  });
  await Notification.create({
    companyId: apex._id, userId: pm._id, title: 'Material Request Pending', message: 'Karthik Reddy requested 300 bags OPC 53 Cement', eventType: 'MATERIAL_REQUEST',
  });
  await SystemSetting.create({ key: 'DEFAULT_GST_RATE_PCT', value: 18 });
  await AuditLog.create({
    companyId: apex._id, actorId: superAdmin._id, actorRole: UserRole.SUPER_ADMIN, action: 'PLATFORM_SEEDED', entityType: 'Company', entityId: String(apex._id), details: 'Seeded Apex & Beta tenants across 45 collections',
  });

  console.log('[BUILDCORE Seed] Seeded 2 companies, 8 role users & operational project/inventory/finance baseline.');
}
