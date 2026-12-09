import crypto from 'crypto';
import { PaymentStatus, ProjectStatus, UserRole } from '../constants/enums';
import { notifyUser, recordAudit } from '../integrations/notificationService';
import { razorpayGateway } from '../integrations/razorpayService';
import { AuthContext, tenantScope } from '../middlewares/authMiddleware';
import {
  Company,
  Contract,
  Expense,
  Inventory,
  Invoice,
  Payment,
  Project,
  ProjectBudget,
  Subcontract,
  User,
  Worker,
} from '../models';
import { ConflictError, ForbiddenError, NotFoundError } from '../utils/errors';

export async function recordProjectExpense(
  actor: AuthContext,
  input: { projectId: string; category: string; description: string; amount: number }
) {
  const proj = await Project.findOne({ _id: input.projectId, companyId: actor.companyId });
  if (!proj) throw new NotFoundError('Project not found');

  const exp = await Expense.create({
    companyId: proj.companyId,
    projectId: proj._id,
    category: input.category,
    description: input.description,
    amount: Math.round(input.amount * 100) / 100,
    recordedBy: actor.id,
  });

  const [budget, agg] = await Promise.all([
    ProjectBudget.findOne({ projectId: proj._id }),
    Expense.aggregate([{ $match: { projectId: proj._id } }, { $group: { _id: null, spent: { $sum: '$amount' } } }]),
  ]);
  const spent = Math.round((agg[0]?.spent || 0) * 100) / 100;
  if (budget && spent > budget.totalAllocated && proj.projectManagerId) {
    await notifyUser({
      companyId: String(proj.companyId),
      userId: String(proj.projectManagerId),
      title: 'Project Budget Exceeded',
      message: `${proj.code} actual expenses (INR ${spent}) exceeded allocated budget (INR ${budget.totalAllocated})`,
      eventType: 'BUDGET_EXCEEDED',
      referenceId: String(proj._id),
    });
  }

  return { expense: exp, totalSpent: spent, totalAllocated: budget?.totalAllocated ?? proj.totalBudget };
}

export async function submitContractorBilling(
  actor: AuthContext,
  input: { contractId: string; workPackage: string; completionPercent: number; billedAmount: number; progressReport?: string }
) {
  const contract = await Contract.findOne({ _id: input.contractId, companyId: actor.companyId });
  if (!contract) throw new NotFoundError('Contract not found in company');

  contract.completionPercent = input.completionPercent;
  await contract.save();

  const sub = await Subcontract.create({
    companyId: contract.companyId,
    contractId: contract._id,
    workPackage: input.workPackage,
    progressReport: input.progressReport || 'Milestone deliverable submitted',
    billedAmount: input.billedAmount,
    paymentRequestStatus: 'PENDING_REVIEW',
  });

  const inv = await Invoice.create({
    companyId: contract.companyId,
    projectId: contract.projectId,
    invoiceNumber: `CTRINV-${Date.now().toString().slice(-6)}`,
    invoiceType: 'CONTRACTOR_BILL',
    subtotal: input.billedAmount,
    taxAmount: Math.round(input.billedAmount * 0.18 * 100) / 100,
    totalAmount: Math.round(input.billedAmount * 1.18 * 100) / 100,
    paymentStatus: PaymentStatus.PENDING,
  });

  return { subcontract: sub, invoice: inv, contract };
}

export async function generateClientInvoice(
  actor: AuthContext,
  input: { projectId: string; amount: number }
) {
  const proj = await Project.findOne({ _id: input.projectId, companyId: actor.companyId });
  if (!proj) throw new NotFoundError('Project not found');

  const subtotal = Math.round(input.amount * 100) / 100;
  const taxAmount = Math.round(subtotal * 0.18 * 100) / 100;
  const totalAmount = Math.round((subtotal + taxAmount) * 100) / 100;

  const invoice = await Invoice.create({
    companyId: proj.companyId,
    projectId: proj._id,
    clientId: proj.clientId,
    invoiceNumber: `BCINV-${Date.now().toString().slice(-6)}`,
    invoiceType: 'CLIENT_BILLING',
    subtotal,
    taxAmount,
    totalAmount,
    paymentStatus: PaymentStatus.PENDING,
  });

  const gw = razorpayGateway.createOrder(invoice.invoiceNumber, totalAmount);
  const payment = await Payment.create({
    companyId: proj.companyId,
    invoiceId: invoice._id,
    projectId: proj._id,
    provider: gw.provider,
    providerOrderId: gw.providerOrderId,
    amount: totalAmount,
    status: PaymentStatus.PENDING,
    isSimulated: gw.isSimulated,
  });

  return { invoice, payment };
}

export async function verifyPaymentSignature(
  actor: AuthContext,
  input: { paymentId: string; simulateFailure?: boolean; providedSignature?: string; providerPaymentId?: string }
) {
  const payment = await Payment.findOne({ _id: input.paymentId, ...(actor.role !== UserRole.SUPER_ADMIN ? { companyId: actor.companyId } : {}) });
  if (!payment) throw new NotFoundError('Payment record not found');
  if (payment.status === PaymentStatus.PAID) throw new ConflictError('Duplicate payment confirmation rejected');

  if (actor.role === UserRole.CLIENT) {
    const proj = await Project.findById(payment.projectId);
    if (!proj || String(proj.clientId) !== actor.clientId) {
      throw new ForbiddenError('Client cannot verify payments for unassigned projects');
    }
  }

  const payId = input.providerPaymentId || `pay_bc_${crypto.randomBytes(6).toString('hex')}`;
  const sig = input.providedSignature || razorpayGateway.signPayload(payment.providerOrderId, payId);
  const valid = razorpayGateway.verifySignature(payment.providerOrderId, payId, sig, input.simulateFailure);

  if (!valid) {
    payment.status = PaymentStatus.FAILED;
    await payment.save();
    return { payment };
  }

  payment.status = PaymentStatus.PAID;
  payment.providerPaymentId = payId;
  payment.signature = sig;
  payment.payerId = actor.id as unknown as typeof payment.payerId;
  payment.paidAt = new Date();
  await payment.save();

  const invoice = await Invoice.findByIdAndUpdate(payment.invoiceId, { paymentStatus: PaymentStatus.PAID }, { new: true });
  await recordAudit({
    companyId: String(payment.companyId),
    actorId: actor.id,
    actorRole: actor.role,
    action: 'PAYMENT_VERIFIED',
    entityType: 'Payment',
    entityId: String(payment._id),
    details: `Order ${payment.providerOrderId} verified (${payment.amount} INR)`,
  });

  return { payment, invoice };
}

export async function getAnalytics(actor: AuthContext) {
  const scope = tenantScope(actor);
  const projectScope: Record<string, unknown> = { ...scope };
  if (actor.role === UserRole.CLIENT && actor.clientId) {
    projectScope.clientId = actor.clientId;
  }

  const [companiesCount, totalProjects, activeProjects, completedProjects, delayedProjects, workforceCount, contractorsCount, budgetAgg, expenseAgg, paidAgg, lowStockAgg] =
    await Promise.all([
      actor.role === UserRole.SUPER_ADMIN ? Company.countDocuments() : Promise.resolve(1),
      Project.countDocuments(projectScope),
      Project.countDocuments({ ...projectScope, status: ProjectStatus.IN_PROGRESS }),
      Project.countDocuments({ ...projectScope, status: ProjectStatus.COMPLETED }),
      Project.countDocuments({ ...projectScope, status: ProjectStatus.DELAYED }),
      Worker.countDocuments(scope),
      User.countDocuments({ ...scope, role: UserRole.CONTRACTOR }),
      Project.aggregate([{ $match: projectScope }, { $group: { _id: null, val: { $sum: '$totalBudget' } } }]),
      Expense.aggregate([{ $match: scope }, { $group: { _id: null, val: { $sum: '$amount' } } }]),
      Invoice.aggregate([{ $match: { ...scope, invoiceType: 'CLIENT_BILLING', paymentStatus: PaymentStatus.PAID } }, { $group: { _id: null, val: { $sum: '$totalAmount' } } }]),
      Inventory.aggregate([
        { $match: scope },
        { $lookup: { from: 'materials', localField: 'materialId', foreignField: '_id', as: 'mat' } },
        { $unwind: '$mat' },
        { $match: { $expr: { $lte: ['$availableQty', '$mat.minStockLevel'] } } },
        { $count: 'cnt' },
      ]),
    ]);

  const totalBudget = Math.round(budgetAgg[0]?.val || 0);
  const totalExpenses = Math.round(expenseAgg[0]?.val || 0);
  const paidRevenue = Math.round(paidAgg[0]?.val || 0);

  return {
    kpis: {
      companiesCount,
      totalProjects,
      activeProjects,
      completedProjects,
      delayedProjects,
      workforceCount,
      contractorsCount,
      totalBudget,
      totalExpenses,
      paidRevenue,
      lowStockMaterials: lowStockAgg[0]?.cnt || 0,
    },
    budgetVsActualSeries: [
      { month: 'Jul', planned: Math.round(totalBudget * 0.14), actual: Math.round(totalExpenses * 0.18) },
      { month: 'Aug', planned: Math.round(totalBudget * 0.16), actual: Math.round(totalExpenses * 0.21) },
      { month: 'Sep', planned: Math.round(totalBudget * 0.18), actual: Math.round(totalExpenses * 0.22) },
      { month: 'Oct', planned: Math.round(totalBudget * 0.17), actual: Math.round(totalExpenses * 0.19) },
      { month: 'Nov', planned: Math.round(totalBudget * 0.19), actual: Math.round(totalExpenses * 0.20) },
      { month: 'Dec', planned: Math.round(totalBudget * 0.16), actual: totalExpenses },
    ],
  };
}
