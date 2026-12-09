import mongoose, { Schema } from 'mongoose';
import { MaterialRequestStatus, PurchaseOrderStatus } from '../constants/enums';

export const Supplier = mongoose.model(
  'Supplier',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      name: { type: String, required: true },
      contactPerson: String,
      email: String,
      phone: String,
      gstin: String,
      rating: { type: Number, default: 4.4 },
    },
    { timestamps: true }
  )
);

export const Warehouse = mongoose.model(
  'Warehouse',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      name: { type: String, required: true },
      location: String,
      managerId: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
  )
);

export const Material = mongoose.model(
  'Material',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      sku: { type: String, required: true },
      qrPayload: String,
      name: { type: String, required: true },
      category: { type: String, required: true },
      unit: { type: String, default: 'Bags' },
      unitPrice: { type: Number, required: true, min: 0 },
      minStockLevel: { type: Number, default: 25 },
      supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier' },
    },
    { timestamps: true }
  )
);

export const Inventory = mongoose.model(
  'Inventory',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true, index: true },
      warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', required: true },
      availableQty: { type: Number, required: true, min: 0 },
      reservedQty: { type: Number, default: 0, min: 0 },
    },
    { timestamps: true }
  )
);

export const InventoryTransaction = mongoose.model(
  'InventoryTransaction',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
      warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', required: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
      movementType: { type: String, enum: ['GOODS_RECEIPT', 'SITE_ISSUE', 'TRANSFER_IN', 'TRANSFER_OUT', 'ADJUSTMENT'], required: true },
      qtyDelta: { type: Number, required: true },
      balanceAfter: { type: Number, required: true },
      referenceCode: String,
      actorId: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
  )
);

export const MaterialRequest = mongoose.model(
  'MaterialRequest',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
      requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      quantity: { type: Number, required: true, min: 1 },
      urgency: { type: String, default: 'STANDARD' },
      notes: String,
      status: { type: String, enum: Object.values(MaterialRequestStatus), default: MaterialRequestStatus.PENDING },
      approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
  )
);

export const PurchaseOrder = mongoose.model(
  'PurchaseOrder',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      poNumber: { type: String, required: true, unique: true },
      materialRequestId: { type: Schema.Types.ObjectId, ref: 'MaterialRequest' },
      supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
      materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
      warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', required: true },
      quantity: { type: Number, required: true, min: 1 },
      totalCost: { type: Number, required: true, min: 0 },
      status: { type: String, enum: Object.values(PurchaseOrderStatus), default: PurchaseOrderStatus.ISSUED },
      createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
  )
);

export const GoodsReceipt = mongoose.model(
  'GoodsReceipt',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      grnNumber: { type: String, required: true, unique: true },
      purchaseOrderId: { type: Schema.Types.ObjectId, ref: 'PurchaseOrder', required: true },
      materialId: { type: Schema.Types.ObjectId, ref: 'Material', required: true },
      warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', required: true },
      receivedQty: { type: Number, required: true, min: 1 },
      receivedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      remarks: String,
    },
    { timestamps: true }
  )
);

export const Equipment = mongoose.model(
  'Equipment',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      equipmentCode: { type: String, required: true },
      name: { type: String, required: true },
      category: String,
      ownershipType: { type: String, enum: ['OWNED', 'RENTED'], default: 'OWNED' },
      hourlyRate: { type: Number, default: 1200 },
      status: { type: String, enum: ['AVAILABLE', 'ALLOCATED', 'MAINTENANCE'], default: 'AVAILABLE' },
      operatingHours: { type: Number, default: 0 },
    },
    { timestamps: true }
  )
);

export const EquipmentAssignment = mongoose.model(
  'EquipmentAssignment',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
      equipmentId: { type: Schema.Types.ObjectId, ref: 'Equipment', required: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
      siteId: { type: Schema.Types.ObjectId, ref: 'ProjectSite' },
      hoursLogged: { type: Number, default: 0 },
      assignedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
  )
);

export const EquipmentMaintenance = mongoose.model(
  'EquipmentMaintenance',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
      equipmentId: { type: Schema.Types.ObjectId, ref: 'Equipment', required: true },
      description: String,
      cost: { type: Number, default: 0 },
      servicedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
  )
);
