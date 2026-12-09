import mongoose, { Schema } from 'mongoose';
import { PaymentStatus } from '../constants/enums';

export const ProjectBudget = mongoose.model(
  'ProjectBudget',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, unique: true },
      laborAllocated: { type: Number, default: 0 },
      materialAllocated: { type: Number, default: 0 },
      equipmentAllocated: { type: Number, default: 0 },
      contractorAllocated: { type: Number, default: 0 },
      totalAllocated: { type: Number, required: true, min: 0 },
      approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      isApproved: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);

export const Expense = mongoose.model(
  'Expense',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      category: { type: String, enum: ['LABOR', 'MATERIALS', 'EQUIPMENT', 'CONTRACTOR', 'TRANSPORT', 'OTHER'], required: true },
      description: { type: String, required: true },
      amount: { type: Number, required: true, min: 0 },
      recordedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      expenseDate: { type: Date, default: Date.now },
    },
    { timestamps: true }
  )
);

export const Invoice = mongoose.model(
  'Invoice',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      invoiceNumber: { type: String, required: true, unique: true },
      invoiceType: { type: String, enum: ['CLIENT_BILLING', 'SUPPLIER_BILL', 'CONTRACTOR_BILL'], required: true },
      clientId: { type: Schema.Types.ObjectId, ref: 'Client' },
      subtotal: { type: Number, required: true, min: 0 },
      taxAmount: { type: Number, default: 0, min: 0 },
      totalAmount: { type: Number, required: true, min: 0 },
      paymentStatus: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
    },
    { timestamps: true }
  )
);

export const Payment = mongoose.model(
  'Payment',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
      payerId: { type: Schema.Types.ObjectId, ref: 'User' },
      provider: { type: String, default: 'RAZORPAY_TEST' },
      providerOrderId: { type: String, required: true },
      providerPaymentId: String,
      signature: String,
      amount: { type: Number, required: true, min: 0 },
      status: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PENDING },
      isSimulated: { type: Boolean, default: true },
      paidAt: Date,
    },
    { timestamps: true }
  )
);

export const Refund = mongoose.model(
  'Refund',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
      paymentId: { type: Schema.Types.ObjectId, ref: 'Payment', required: true },
      amount: { type: Number, required: true },
      reason: String,
      status: { type: String, default: 'PROCESSED' },
    },
    { timestamps: true }
  )
);

export const Notification = mongoose.model(
  'Notification',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', index: true },
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      title: { type: String, required: true },
      message: { type: String, required: true },
      eventType: { type: String, default: 'SYSTEM' },
      referenceId: String,
      deliveryChannel: { type: String, default: 'IN_APP' },
      isRead: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);

export const SupportTicket = mongoose.model(
  'SupportTicket',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
      createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      ticketNumber: { type: String, required: true, unique: true },
      subject: { type: String, required: true },
      description: String,
      status: { type: String, default: 'OPEN' },
    },
    { timestamps: true }
  )
);

export const Review = mongoose.model(
  'Review',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
      authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      rating: { type: Number, required: true, min: 1, max: 5 },
      comment: String,
    },
    { timestamps: true }
  )
);
