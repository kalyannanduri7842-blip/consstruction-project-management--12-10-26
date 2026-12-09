import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { AuditLog, Notification } from '../models';
import { emitSocket } from '../sockets/socketManager';

export function getExternalEmailStatus(): string {
  return env.smtpHost ? 'CONFIGURED' : 'NOT_CONFIGURED';
}

export async function sendEmailIfConfigured(to: string, subject: string, text: string): Promise<{ delivered: boolean; channelStatus: string }> {
  if (!env.smtpHost || !env.smtpUser) {
    return { delivered: false, channelStatus: 'NOT_CONFIGURED' };
  }
  const transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    auth: { user: env.smtpUser, pass: env.smtpPass },
  });
  await transporter.sendMail({ from: env.smtpUser, to, subject, text });
  return { delivered: true, channelStatus: 'DELIVERED' };
}

export async function notifyUser(input: {
  companyId?: string;
  userId: string;
  title: string;
  message: string;
  eventType?: string;
  referenceId?: string;
}) {
  const n = await Notification.create({
    companyId: input.companyId,
    userId: input.userId,
    title: input.title,
    message: input.message,
    eventType: input.eventType || 'SYSTEM',
    referenceId: input.referenceId,
    deliveryChannel: 'IN_APP',
  });
  if (input.companyId) {
    emitSocket(`company:${input.companyId}`, 'notification:new', n);
  }
  return n;
}

export async function recordAudit(input: {
  companyId?: string;
  actorId?: string;
  actorRole?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
}) {
  return AuditLog.create(input);
}
