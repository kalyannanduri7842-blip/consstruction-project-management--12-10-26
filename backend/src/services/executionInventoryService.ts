import {
  AttendanceStatus,
  DprStatus,
  IncidentSeverity,
  InspectionResult,
  MaterialRequestStatus,
  PaymentStatus,
  PurchaseOrderStatus,
  TaskStatus,
  UserRole,
} from '../constants/enums';
import { notifyUser, recordAudit } from '../integrations/notificationService';
import { AuthContext } from '../middlewares/authMiddleware';
import {
  Attendance,
  DailyProgressReport,
  Equipment,
  EquipmentAssignment,
  GoodsReceipt,
  Inventory,
  InventoryTransaction,
  Invoice,
  Material,
  MaterialRequest,
  Project,
  ProjectSite,
  PurchaseOrder,
  QualityInspection,
  SafetyIncident,
  Supplier,
  Task,
  User,
  Warehouse,
  Worker,
} from '../models';
import { emitSocket } from '../sockets/socketManager';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/errors';

export async function recordAttendance(
  actor: AuthContext,
  input: { workerId: string; projectId: string; date: string; status: AttendanceStatus; overtimeHours?: number }
) {
  const worker = await Worker.findOne({ _id: input.workerId, companyId: actor.companyId });
  if (!worker) throw new NotFoundError('Worker not found in tenant company');

  let multiplier = 1;
  if (input.status === AttendanceStatus.ABSENT || input.status === AttendanceStatus.LEAVE) multiplier = 0;
  else if (input.status === AttendanceStatus.HALF_DAY) multiplier = 0.5;
  const otPay = (input.overtimeHours || 0) * Math.round(worker.dailyWage / 8);
  const wageEarned = Math.round(worker.dailyWage * multiplier) + otPay;

  const att = await Attendance.create({
    companyId: actor.companyId,
    projectId: input.projectId,
    siteId: worker.siteId,
    workerId: worker._id,
    date: input.date,
    status: input.status,
    overtimeHours: input.overtimeHours || 0,
    wageEarned,
    recordedBy: actor.id,
  });
  return att;
}

export async function submitDpr(
  actor: AuthContext,
  input: { projectId: string; reportDate: string; weather?: string; workforceCount: number; workCompleted: string; workInProgress?: string; safetyObservations?: string }
) {
  const proj = await Project.findOne({ _id: input.projectId, companyId: actor.companyId });
  if (!proj) throw new NotFoundError('Project not found in company');

  const dpr = await DailyProgressReport.create({
    companyId: proj.companyId,
    projectId: proj._id,
    submittedBy: actor.id,
    reportDate: input.reportDate,
    weather: input.weather || 'Clear 30C',
    workforceCount: input.workforceCount,
    workCompleted: input.workCompleted,
    workInProgress: input.workInProgress || 'Ongoing structural milestones',
    safetyObservations: input.safetyObservations || 'All PPE protocols followed',
  });

  emitSocket(`company:${String(proj.companyId)}`, 'dpr:submitted', dpr);
  return dpr;
}

export async function reviewDpr(actor: AuthContext, dprId: string, status: DprStatus, remarks?: string) {
  const dpr = await DailyProgressReport.findOne({ _id: dprId, companyId: actor.companyId });
  if (!dpr) throw new NotFoundError('Daily progress report not found');

  dpr.status = status;
  dpr.reviewedBy = actor.id as unknown as typeof dpr.reviewedBy;
  dpr.reviewerRemarks = remarks;
  await dpr.save();

  await notifyUser({
    companyId: String(dpr.companyId),
    userId: String(dpr.submittedBy),
    title: `DPR ${status}`,
    message: `Daily progress report (${dpr.reportDate}) marked ${status}`,
    eventType: 'DPR_REVIEWED',
    referenceId: String(dpr._id),
  });
  return dpr;
}

export async function createQualityInspection(
  actor: AuthContext,
  input: { projectId: string; inspectionType: string; checklistSummary?: string; result: InspectionResult; defectNotes?: string }
) {
  const proj = await Project.findOne({ _id: input.projectId, companyId: actor.companyId });
  if (!proj) throw new NotFoundError('Project not found');

  let correctiveTaskId: string | undefined;
  if (input.result === InspectionResult.FAILED || input.result === InspectionResult.NEEDS_CORRECTION) {
    const task = await Task.create({
      companyId: proj.companyId,
      projectId: proj._id,
      title: `Corrective Action: ${input.inspectionType}`,
      description: input.defectNotes || 'Rectify failed quality inspection defect',
      priority: 'HIGH',
      status: TaskStatus.TODO,
    });
    correctiveTaskId = String(task._id);
    if (proj.projectManagerId) {
      await notifyUser({
        companyId: String(proj.companyId),
        userId: String(proj.projectManagerId),
        title: 'Quality Inspection Failed',
        message: `${input.inspectionType} failed on ${proj.code}. Corrective task created.`,
        eventType: 'INSPECTION_FAILED',
        referenceId: correctiveTaskId,
      });
    }
  }

  return QualityInspection.create({
    companyId: proj.companyId,
    projectId: proj._id,
    inspectorId: actor.id,
    inspectionType: input.inspectionType,
    checklistSummary: input.checklistSummary || 'Standard structural QA verification',
    result: input.result,
    defectNotes: input.defectNotes,
    correctiveTaskId,
  });
}

export async function reportSafetyIncident(
  actor: AuthContext,
  input: { projectId: string; title: string; incidentType?: string; severity: IncidentSeverity; description?: string; correctiveAction?: string }
) {
  const proj = await Project.findOne({ _id: input.projectId, companyId: actor.companyId });
  if (!proj) throw new NotFoundError('Project not found');

  const inc = await SafetyIncident.create({
    companyId: proj.companyId,
    projectId: proj._id,
    reportedBy: actor.id,
    title: input.title,
    incidentType: input.incidentType || 'HAZARD',
    severity: input.severity,
    description: input.description,
    correctiveAction: input.correctiveAction || 'Toolbox talk & barricade inspection queued',
  });

  if (input.severity === IncidentSeverity.HIGH || input.severity === IncidentSeverity.CRITICAL) {
    await ProjectSite.updateMany({ projectId: proj._id }, { safetyStatus: 'REVIEW_REQUIRED' });
  }

  emitSocket(`company:${String(proj.companyId)}`, 'safety:incident', inc);
  return inc;
}

export async function createMaterialRequest(
  actor: AuthContext,
  input: { projectId: string; materialId: string; quantity: number; urgency?: string; notes?: string }
) {
  const proj = await Project.findOne({ _id: input.projectId, companyId: actor.companyId });
  if (!proj) throw new NotFoundError('Project not found');
  const mat = await Material.findOne({ _id: input.materialId, companyId: actor.companyId });
  if (!mat) throw new NotFoundError('Material not found');

  const reqDoc = await MaterialRequest.create({
    companyId: proj.companyId,
    projectId: proj._id,
    materialId: mat._id,
    requestedBy: actor.id,
    quantity: input.quantity,
    urgency: input.urgency || 'STANDARD',
    notes: input.notes,
  });

  return reqDoc;
}

export async function approveMaterialRequest(actor: AuthContext, requestId: string) {
  const mr = await MaterialRequest.findOne({ _id: requestId, companyId: actor.companyId });
  if (!mr) throw new NotFoundError('Material request not found');
  mr.status = MaterialRequestStatus.PM_APPROVED;
  mr.approvedBy = actor.id as unknown as typeof mr.approvedBy;
  await mr.save();
  return mr;
}

export async function generatePurchaseOrder(
  actor: AuthContext,
  input: { materialRequestId?: string; materialId: string; supplierId: string; warehouseId: string; quantity: number }
) {
  const mat = await Material.findOne({ _id: input.materialId, companyId: actor.companyId });
  if (!mat) throw new NotFoundError('Material not found');
  const sup = await Supplier.findOne({ _id: input.supplierId, companyId: actor.companyId });
  if (!sup) throw new NotFoundError('Supplier not found');
  const wh = await Warehouse.findOne({ _id: input.warehouseId, companyId: actor.companyId });
  if (!wh) throw new NotFoundError('Warehouse not found');

  const po = await PurchaseOrder.create({
    companyId: actor.companyId,
    poNumber: `PO-${Date.now().toString().slice(-6)}`,
    materialRequestId: input.materialRequestId || undefined,
    supplierId: sup._id,
    materialId: mat._id,
    warehouseId: wh._id,
    quantity: input.quantity,
    totalCost: Math.round(mat.unitPrice * input.quantity * 100) / 100,
    status: PurchaseOrderStatus.ISSUED,
    createdBy: actor.id,
  });

  if (input.materialRequestId) {
    await MaterialRequest.findByIdAndUpdate(input.materialRequestId, { status: MaterialRequestStatus.PO_GENERATED });
  }
  return po;
}

export async function receivePurchaseOrderGoods(actor: AuthContext, poId: string, remarks?: string) {
  const po = await PurchaseOrder.findOne({ _id: poId, companyId: actor.companyId });
  if (!po) throw new NotFoundError('Purchase order not found');
  if (po.status === PurchaseOrderStatus.DELIVERED) throw new ConflictError('Goods already received for this purchase order');

  let inv = await Inventory.findOne({ companyId: actor.companyId, materialId: po.materialId, warehouseId: po.warehouseId });
  if (!inv) {
    inv = await Inventory.create({ companyId: actor.companyId, materialId: po.materialId, warehouseId: po.warehouseId, availableQty: 0, reservedQty: 0 });
  }
  inv.availableQty += po.quantity;
  await inv.save();

  po.status = PurchaseOrderStatus.DELIVERED;
  await po.save();

  if (po.materialRequestId) {
    await MaterialRequest.findByIdAndUpdate(po.materialRequestId, { status: MaterialRequestStatus.FULFILLED });
  }

  const grn = await GoodsReceipt.create({
    companyId: actor.companyId,
    grnNumber: `GRN-${Date.now().toString().slice(-6)}`,
    purchaseOrderId: po._id,
    materialId: po.materialId,
    warehouseId: po.warehouseId,
    receivedQty: po.quantity,
    receivedBy: actor.id,
    remarks: remarks || 'Verified quantity & quality at warehouse gate',
  });

  await InventoryTransaction.create({
    companyId: actor.companyId,
    materialId: po.materialId,
    warehouseId: po.warehouseId,
    movementType: 'GOODS_RECEIPT',
    qtyDelta: po.quantity,
    balanceAfter: inv.availableQty,
    referenceCode: grn.grnNumber,
    actorId: actor.id,
  });

  const anyProj = await Project.findOne({ companyId: actor.companyId }).sort({ createdAt: 1 });
  if (anyProj) {
    const tax = Math.round(po.totalCost * 0.18 * 100) / 100;
    await Invoice.create({
      companyId: actor.companyId,
      projectId: anyProj._id,
      invoiceNumber: `SUPINV-${Date.now().toString().slice(-6)}`,
      invoiceType: 'SUPPLIER_BILL',
      subtotal: po.totalCost,
      taxAmount: tax,
      totalAmount: Math.round((po.totalCost + tax) * 100) / 100,
      paymentStatus: PaymentStatus.PENDING,
    });
  }

  return { grn, purchaseOrder: po, inventory: inv };
}

export async function issueOrConsumeMaterial(
  actor: AuthContext,
  input: { materialId: string; warehouseId: string; projectId: string; quantity: number }
) {
  if (input.quantity <= 0) throw new BadRequestError('Issue quantity must be greater than zero');
  const inv = await Inventory.findOne({ companyId: actor.companyId, materialId: input.materialId, warehouseId: input.warehouseId });
  if (!inv || inv.availableQty < input.quantity) {
    throw new BadRequestError(`Insufficient warehouse stock (${inv?.availableQty ?? 0} remaining). Negative stock is blocked.`);
  }

  inv.availableQty -= input.quantity;
  await inv.save();

  const mat = await Material.findById(input.materialId);
  await InventoryTransaction.create({
    companyId: actor.companyId,
    materialId: input.materialId,
    warehouseId: input.warehouseId,
    projectId: input.projectId,
    movementType: 'SITE_ISSUE',
    qtyDelta: -input.quantity,
    balanceAfter: inv.availableQty,
    referenceCode: `ISSUE-${Date.now().toString().slice(-5)}`,
    actorId: actor.id,
  });

  if (mat && inv.availableQty <= mat.minStockLevel) {
    const pms = await User.find({ companyId: actor.companyId, role: { $in: [UserRole.PROCUREMENT_MANAGER, UserRole.COMPANY_ADMIN] } }).select('_id');
    for (const u of pms) {
      await notifyUser({
        companyId: actor.companyId,
        userId: String(u._id),
        title: 'Low Material Stock Alert',
        message: `${mat.name} (${mat.sku}) is down to ${inv.availableQty} ${mat.unit}`,
        eventType: 'LOW_STOCK',
        referenceId: String(mat._id),
      });
    }
  }

  return inv;
}

export async function assignEquipment(actor: AuthContext, input: { equipmentId: string; projectId: string; hoursLogged?: number }) {
  const eq = await Equipment.findOne({ _id: input.equipmentId, companyId: actor.companyId });
  if (!eq) throw new NotFoundError('Equipment not found');
  eq.status = 'ALLOCATED';
  eq.operatingHours += input.hoursLogged || 8;
  await eq.save();

  await EquipmentAssignment.create({
    companyId: actor.companyId,
    equipmentId: eq._id,
    projectId: input.projectId,
    hoursLogged: input.hoursLogged || 8,
  });
  await recordAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    actorRole: actor.role,
    action: 'EQUIPMENT_ASSIGNED',
    entityType: 'Equipment',
    entityId: String(eq._id),
    details: `${eq.equipmentCode} logged ${input.hoursLogged || 8}h`,
  });
  return eq;
}
