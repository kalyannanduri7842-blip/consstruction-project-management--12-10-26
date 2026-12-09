import mongoose, { Schema } from 'mongoose';
import {
  DprStatus,
  IncidentSeverity,
  InspectionResult,
  ProjectCategory,
  ProjectStatus,
  TaskStatus,
} from '../constants/enums';

export const Project = mongoose.model(
  'Project',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      branchId: { type: Schema.Types.ObjectId, ref: 'Branch' },
      clientId: { type: Schema.Types.ObjectId, ref: 'Client', index: true },
      projectManagerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
      code: { type: String, required: true, uppercase: true },
      name: { type: String, required: true, trim: true },
      category: { type: String, enum: Object.values(ProjectCategory), default: ProjectCategory.COMMERCIAL },
      description: String,
      location: { type: String, required: true },
      startDate: Date,
      expectedCompletionDate: Date,
      actualCompletionDate: Date,
      totalBudget: { type: Number, required: true, min: 0 },
      areaSqFt: { type: Number, default: 25000 },
      floorsCount: { type: Number, default: 6 },
      progressPercent: { type: Number, default: 0, min: 0, max: 100 },
      status: { type: String, enum: Object.values(ProjectStatus), default: ProjectStatus.IN_PROGRESS, index: true },
      clientVisible: { type: Boolean, default: true },
      isDeleted: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);

export const ProjectSite = mongoose.model(
  'ProjectSite',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      name: { type: String, required: true },
      address: String,
      coordinates: String,
      siteEngineerId: { type: Schema.Types.ObjectId, ref: 'User' },
      siteSupervisorId: { type: Schema.Types.ObjectId, ref: 'User' },
      safetyStatus: { type: String, default: 'COMPLIANT' },
      progressPercent: { type: Number, default: 0 },
    },
    { timestamps: true }
  )
);

export const ProjectMember = mongoose.model(
  'ProjectMember',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      assignedRole: String,
    },
    { timestamps: true }
  )
);

export const Milestone = mongoose.model(
  'Milestone',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      sequenceNo: { type: Number, required: true },
      title: { type: String, required: true },
      targetDate: Date,
      completionPercent: { type: Number, default: 0, min: 0, max: 100 },
      status: { type: String, default: 'IN_PROGRESS' },
      clientApproved: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);

export const Task = mongoose.model(
  'Task',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      siteId: { type: Schema.Types.ObjectId, ref: 'ProjectSite' },
      milestoneId: { type: Schema.Types.ObjectId, ref: 'Milestone' },
      assignedToId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
      title: { type: String, required: true },
      description: String,
      priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
      startDate: Date,
      dueDate: Date,
      status: { type: String, enum: Object.values(TaskStatus), default: TaskStatus.TODO, index: true },
      progressPercent: { type: Number, default: 0, min: 0, max: 100 },
      comments: [{ authorName: String, text: String, at: { type: Date, default: Date.now } }],
    },
    { timestamps: true }
  )
);

export const TaskDependency = mongoose.model(
  'TaskDependency',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
      taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
      dependsOnTaskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true },
    },
    { timestamps: true }
  )
);

export const Contract = mongoose.model(
  'Contract',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      contractorId: { type: Schema.Types.ObjectId, ref: 'Contractor', required: true },
      contractNumber: { type: String, required: true, unique: true },
      workCategory: { type: String, required: true },
      contractAmount: { type: Number, required: true, min: 0 },
      paidAmount: { type: Number, default: 0, min: 0 },
      completionPercent: { type: Number, default: 0, min: 0, max: 100 },
      paymentTerms: { type: String, default: 'Net 15 on milestone sign-off' },
      status: { type: String, default: 'ACTIVE' },
      startDate: Date,
      endDate: Date,
    },
    { timestamps: true }
  )
);

export const Subcontract = mongoose.model(
  'Subcontract',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
      contractId: { type: Schema.Types.ObjectId, ref: 'Contract', required: true, index: true },
      workPackage: { type: String, required: true },
      progressReport: String,
      billedAmount: { type: Number, default: 0 },
      engineerVerified: { type: Boolean, default: false },
      paymentRequestStatus: { type: String, default: 'NONE' },
    },
    { timestamps: true }
  )
);

export const QualityInspection = mongoose.model(
  'QualityInspection',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      siteId: { type: Schema.Types.ObjectId, ref: 'ProjectSite' },
      inspectorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      inspectionType: { type: String, required: true },
      checklistSummary: String,
      result: { type: String, enum: Object.values(InspectionResult), required: true },
      defectNotes: String,
      correctiveTaskId: { type: Schema.Types.ObjectId, ref: 'Task' },
    },
    { timestamps: true }
  )
);

export const SafetyInspection = mongoose.model(
  'SafetyInspection',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
      siteId: { type: Schema.Types.ObjectId, ref: 'ProjectSite' },
      inspectorId: { type: Schema.Types.ObjectId, ref: 'User' },
      ppeCompliant: { type: Boolean, default: true },
      findings: String,
      status: { type: String, default: 'PASSED' },
    },
    { timestamps: true }
  )
);

export const SafetyIncident = mongoose.model(
  'SafetyIncident',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      siteId: { type: Schema.Types.ObjectId, ref: 'ProjectSite' },
      reportedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      title: { type: String, required: true },
      incidentType: { type: String, default: 'NEAR_MISS' },
      severity: { type: String, enum: Object.values(IncidentSeverity), default: IncidentSeverity.MEDIUM },
      description: String,
      correctiveAction: String,
      status: { type: String, default: 'OPEN' },
    },
    { timestamps: true }
  )
);

export const DailyProgressReport = mongoose.model(
  'DailyProgressReport',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
      siteId: { type: Schema.Types.ObjectId, ref: 'ProjectSite' },
      submittedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      reportDate: { type: String, required: true },
      weather: { type: String, default: 'Clear 31C' },
      workforceCount: { type: Number, default: 0 },
      workCompleted: { type: String, required: true },
      workInProgress: String,
      delaysNoted: String,
      safetyObservations: String,
      status: { type: String, enum: Object.values(DprStatus), default: DprStatus.SUBMITTED },
      reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      reviewerRemarks: String,
    },
    { timestamps: true }
  )
);

export const DocumentModel = mongoose.model(
  'Document',
  new Schema(
    {
      companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true, index: true },
      projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
      title: { type: String, required: true },
      docType: { type: String, default: 'BLUEPRINT' },
      fileUrl: String,
      uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      clientVisible: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);
