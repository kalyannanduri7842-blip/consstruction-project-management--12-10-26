import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AccountStatus, ProjectStatus, TaskStatus, UserRole } from '../constants/enums';
import { notifyUser, recordAudit } from '../integrations/notificationService';
import { AuthContext } from '../middlewares/authMiddleware';
import {
  Branch,
  Company,
  IUser,
  Milestone,
  Project,
  ProjectBudget,
  ProjectSite,
  Task,
  TaskDependency,
  User,
} from '../models';
import { emitSocket } from '../sockets/socketManager';
import { ConflictError, ForbiddenError, NotFoundError, UnauthorizedError } from '../utils/errors';

function signTokens(user: IUser) {
  const accessToken = jwt.sign(
    {
      sub: String(user._id),
      email: user.email,
      role: user.role,
      companyId: user.companyId ? String(user.companyId) : undefined,
      clientId: user.clientId ? String(user.clientId) : undefined,
    },
    env.jwtAccessSecret,
    { expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'] }
  );
  const refreshToken = jwt.sign(
    { sub: String(user._id), jti: crypto.randomUUID() },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn as jwt.SignOptions['expiresIn'] }
  );
  return { accessToken, refreshToken };
}

export async function login(email: string, password: string) {
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new UnauthorizedError('Invalid email or password');
  }
  if (user.status !== AccountStatus.ACTIVE) {
    throw new ForbiddenError('Account suspended');
  }
  if (user.companyId) {
    const company = await Company.findById(user.companyId);
    if (company && !company.isActive) {
      throw new ForbiddenError('Company tenant account is suspended');
    }
  }
  const tokens = signTokens(user);
  user.refreshTokens = [...user.refreshTokens.slice(-4), tokens.refreshToken];
  await user.save();

  await recordAudit({
    companyId: user.companyId ? String(user.companyId) : undefined,
    actorId: String(user._id),
    actorRole: user.role,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: String(user._id),
  });

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
      clientId: user.clientId,
    },
  };
}

export async function refresh(refreshToken: string) {
  try {
    const decoded = jwt.verify(refreshToken, env.jwtRefreshSecret) as { sub: string };
    const user = await User.findById(decoded.sub);
    if (!user || !user.refreshTokens.includes(refreshToken)) throw new UnauthorizedError('Invalid refresh token');
    const next = signTokens(user);
    user.refreshTokens = [...user.refreshTokens.filter((t) => t !== refreshToken).slice(-4), next.refreshToken];
    await user.save();
    return {
      accessToken: next.accessToken,
      refreshToken: next.refreshToken,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
        clientId: user.clientId,
      },
    };
  } catch {
    throw new UnauthorizedError('Expired refresh token');
  }
}

export async function registerCompany(input: {
  companyName: string;
  code: string;
  city?: string;
  adminName: string;
  email: string;
  password: string;
}) {
  const emailLower = input.email.toLowerCase().trim();
  if (await User.findOne({ email: emailLower })) throw new ConflictError('User email already exists');
  if (await Company.findOne({ code: input.code.toUpperCase().trim() })) throw new ConflictError('Company code already registered');

  const company = await Company.create({
    name: input.companyName,
    code: input.code.toUpperCase().trim(),
    email: emailLower,
    city: input.city || 'Hyderabad',
    isActive: true,
  });
  const branch = await Branch.create({
    companyId: company._id,
    name: `${input.city || 'HQ'} Main Branch`,
    code: `${company.code}-HQ`,
    city: input.city || 'Hyderabad',
  });
  const user = await User.create({
    companyId: company._id,
    branchId: branch._id,
    fullName: input.adminName,
    email: emailLower,
    passwordHash: await bcrypt.hash(input.password, 10),
    role: UserRole.COMPANY_ADMIN,
    status: AccountStatus.ACTIVE,
  });

  const tokens = signTokens(user);
  user.refreshTokens = [tokens.refreshToken];
  await user.save();

  await recordAudit({
    companyId: String(company._id),
    actorId: String(user._id),
    actorRole: user.role,
    action: 'COMPANY_REGISTERED',
    entityType: 'Company',
    entityId: String(company._id),
    details: company.name,
  });

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role, companyId: user.companyId },
    company,
  };
}

export async function createProject(
  actor: AuthContext,
  input: {
    name: string;
    code?: string;
    category?: string;
    location: string;
    totalBudget: number;
    clientId?: string;
    projectManagerId?: string;
    siteName?: string;
    description?: string;
  }
) {
  if (!actor.companyId) throw new ForbiddenError('Tenant companyId missing');
  const code = (input.code || `PRJ-${Date.now().toString().slice(-5)}`).toUpperCase();

  const project = await Project.create({
    companyId: actor.companyId,
    code,
    name: input.name,
    category: input.category || 'COMMERCIAL',
    location: input.location,
    totalBudget: input.totalBudget,
    clientId: input.clientId || undefined,
    projectManagerId: input.projectManagerId || undefined,
    description: input.description || 'Enterprise construction execution project',
    status: ProjectStatus.IN_PROGRESS,
    startDate: new Date(),
    expectedCompletionDate: new Date(Date.now() + 240 * 86400 * 1000),
  });

  await ProjectSite.create({
    companyId: actor.companyId,
    projectId: project._id,
    name: input.siteName || `${input.name} Primary Site`,
    address: input.location,
  });

  await ProjectBudget.create({
    companyId: actor.companyId,
    projectId: project._id,
    laborAllocated: Math.round(input.totalBudget * 0.25),
    materialAllocated: Math.round(input.totalBudget * 0.45),
    equipmentAllocated: Math.round(input.totalBudget * 0.15),
    contractorAllocated: Math.round(input.totalBudget * 0.15),
    totalAllocated: input.totalBudget,
    approvedBy: actor.id,
  });

  const baseMilestones = ['Site Preparation', 'Excavation & Foundation', 'Structural Framework', 'MEP & Finishing'];
  for (let i = 0; i < baseMilestones.length; i++) {
    await Milestone.create({
      companyId: actor.companyId,
      projectId: project._id,
      sequenceNo: i + 1,
      title: baseMilestones[i],
      status: i === 0 ? 'IN_PROGRESS' : 'PENDING',
    });
  }

  emitSocket(`company:${actor.companyId}`, 'project:created', project);
  await notifyUser({
    companyId: actor.companyId,
    userId: actor.id,
    title: 'Project Created',
    message: `${project.code} - ${project.name} initialized with budget INR ${input.totalBudget}`,
    eventType: 'PROJECT_CREATED',
    referenceId: String(project._id),
  });

  return project;
}

export async function createTask(
  actor: AuthContext,
  input: {
    projectId: string;
    title: string;
    priority?: string;
    assignedToId?: string;
    dependsOnTaskId?: string;
    description?: string;
  }
) {
  const proj = await Project.findOne({ _id: input.projectId, ...(actor.role !== UserRole.SUPER_ADMIN ? { companyId: actor.companyId } : {}) });
  if (!proj) throw new NotFoundError('Project not found in your company');

  const task = await Task.create({
    companyId: proj.companyId,
    projectId: proj._id,
    title: input.title,
    priority: input.priority || 'MEDIUM',
    assignedToId: input.assignedToId || undefined,
    description: input.description,
    status: TaskStatus.TODO,
  });

  if (input.dependsOnTaskId) {
    await TaskDependency.create({
      companyId: proj.companyId,
      taskId: task._id,
      dependsOnTaskId: input.dependsOnTaskId,
    });
  }

  emitSocket(`project:${String(proj._id)}`, 'task:updated', task);
  return task;
}

export async function updateTaskStatus(actor: AuthContext, taskId: string, status: TaskStatus) {
  const task = await Task.findOne({ _id: taskId, ...(actor.role !== UserRole.SUPER_ADMIN ? { companyId: actor.companyId } : {}) });
  if (!task) throw new NotFoundError('Task not found');

  if (status === TaskStatus.COMPLETED) {
    const deps = await TaskDependency.find({ taskId: task._id }).lean();
    if (deps.length > 0) {
      const prereqIds = deps.map((d) => d.dependsOnTaskId);
      const incomplete = await Task.findOne({ _id: { $in: prereqIds }, status: { $ne: TaskStatus.COMPLETED } });
      if (incomplete) {
        throw new ConflictError(`Task dependency violation: prerequisite task "${incomplete.title}" is still ${incomplete.status}`);
      }
    }
    task.progressPercent = 100;
  } else if (status === TaskStatus.IN_PROGRESS && task.progressPercent < 25) {
    task.progressPercent = 35;
  }

  task.status = status;
  await task.save();

  const [allCount, doneCount] = await Promise.all([
    Task.countDocuments({ projectId: task.projectId }),
    Task.countDocuments({ projectId: task.projectId, status: TaskStatus.COMPLETED }),
  ]);
  if (allCount > 0) {
    const pct = Math.round((doneCount / allCount) * 100);
    await Project.findByIdAndUpdate(task.projectId, { progressPercent: pct });
  }

  emitSocket(`project:${String(task.projectId)}`, 'task:updated', task);
  return task;
}
