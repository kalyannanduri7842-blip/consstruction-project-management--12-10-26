import mongoose, { Document, Schema } from 'mongoose';
import { AccountStatus, AttendanceStatus, UserRole } from '../constants/enums';

export interface IUser extends Document {
  companyId?: mongoose.Types.ObjectId;
  fullName: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: UserRole;
  status: AccountStatus;
  clientId?: mongoose.Types.ObjectId;
  branchId?: mongoose.Types.ObjectId;
  refreshTokens: string[];
}

const userSchema = new Schema<IUser>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: String,
    passwordHash: { type: String, required: true },
    role: { type: String, enum: Object.values(UserRole), required: true, index: true },
    status: { type: String, enum: Object.values(AccountStatus), default: AccountStatus.ACTIVE },
    clientId: { type: Schema.Types.ObjectId, ref: 'Client' },
    branchId: { type: Schema.Types.ObjectId, ref: 'Branch' },
    refreshTokens: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', userSchema);

export const Role = mongoose.model(
  'Role',
  new Schema({ name: { type: String, required: true, unique: true }, description: String }, { timestamps: true })
);

export const Permission = mongoose.model(
  'Permission',
  new Schema(
    { roleName: { type: String, required: true, index: true }, module: String, actions: [String] },
    { timestamps: true }
  )
);

export const Company = mongoose.model(
  'Company',
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      code: { type: String, required: true, unique: true, uppercase: true },
      registrationNo: String,
      gstin: String,
      email: { type: String, required: true },
      phone: String,
      city: String,
      subscriptionPlan: { type: String, default: 'ENTERPRISE' },
      isActive: { type: Boolean, default: true, index: true },
    },
    { timestamps: true }
  )
);

export const Branch = mongoose.model(
  'Branch',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      name: { type: String, required: true },
      code: { type: String, required: true },
      city: String,
      address: String,
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);

export const Client = mongoose.model(
  'Client',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: 'User' },
      name: { type: String, required: true },
      organization: String,
      email: { type: String, required: true },
      phone: String,
      address: String,
    },
    { timestamps: true }
  )
);

export const Employee = mongoose.model(
  'Employee',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: 'User' },
      employeeCode: { type: String, required: true },
      department: { type: String, required: true },
      designation: { type: String, required: true },
      monthlySalary: { type: Number, default: 45000 },
      branchId: { type: Schema.Types.ObjectId, ref: 'Branch' },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);

export const Worker = mongoose.model(
  'Worker',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', index: true },
      siteId: { type: Schema.Types.ObjectId, ref: 'ProjectSite' },
      workerCode: { type: String, required: true },
      fullName: { type: String, required: true },
      tradeSkill: { type: String, required: true },
      dailyWage: { type: Number, required: true, min: 0 },
      phone: String,
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);

export const Attendance = mongoose.model(
  'Attendance',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      siteId: { type: Schema.Types.ObjectId, ref: 'ProjectSite' },
      workerId: { type: Schema.Types.ObjectId, ref: 'Worker', required: true, index: true },
      date: { type: String, required: true, index: true },
      status: { type: String, enum: Object.values(AttendanceStatus), required: true },
      overtimeHours: { type: Number, default: 0, min: 0 },
      wageEarned: { type: Number, default: 0, min: 0 },
      recordedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
  )
);

export const LeaveRequest = mongoose.model(
  'LeaveRequest',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      startDate: String,
      endDate: String,
      reason: String,
      status: { type: String, default: 'PENDING' },
    },
    { timestamps: true }
  )
);

export const Contractor = mongoose.model(
  'Contractor',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: 'User' },
      companyName: { type: String, required: true },
      contactPerson: { type: String, required: true },
      email: String,
      phone: String,
      specialty: { type: String, required: true },
      licenseNumber: String,
      rating: { type: Number, default: 4.5 },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);

export const AuditLog = mongoose.model(
  'AuditLog',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', index: true },
      actorId: { type: Schema.Types.ObjectId, ref: 'User' },
      actorRole: String,
      action: { type: String, required: true },
      entityType: { type: String, required: true },
      entityId: String,
      details: String,
    },
    { timestamps: true }
  )
);

export const SystemSetting = mongoose.model(
  'SystemSetting',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company' },
      key: { type: String, required: true, unique: true },
      value: Schema.Types.Mixed,
    },
    { timestamps: true }
  )
);
