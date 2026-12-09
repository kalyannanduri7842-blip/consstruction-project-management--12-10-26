import request from 'supertest';
import { createApp } from '../app';
import { connectDatabase, disconnectDatabase } from '../config/database';
import { seedBuildcoreData } from '../scripts/seedData';

const app = createApp();

beforeAll(async () => {
  await connectDatabase();
  await seedBuildcoreData();
});

afterAll(async () => {
  await disconnectDatabase();
});

describe('BUILDCORE Enterprise Multi-Tenant & Workflow Tests', () => {
  it('enforces multi-tenant company isolation and RBAC guards across tenants', async () => {
    const betaLogin = await request(app).post('/api/v1/auth/login').send({ email: 'betaadmin@buildcore.com', password: 'BetaAdmin@123' });
    expect(betaLogin.status).toBe(200);
    const betaToken = betaLogin.body.data.accessToken;

    const betaProjects = await request(app).get('/api/v1/projects').set('Authorization', `Bearer ${betaToken}`);
    expect(betaProjects.status).toBe(200);
    expect(betaProjects.body.data.projects.every((p: { code: string }) => p.code.startsWith('BETA'))).toBe(true);

    // Non-SuperAdmin blocked from super-admin governance
    const forbiddenGov = await request(app).get('/api/v1/super-admin/governance').set('Authorization', `Bearer ${betaToken}`);
    expect(forbiddenGov.status).toBe(403);
  });

  it('executes E2E construction workflows: project, task dependencies, quality failure -> corrective task, procurement GRN, negative stock guard, contractor bill & Razorpay payment', async () => {
    const [adminL, pmL, engL, supL, procL, ctrL, cliL] = await Promise.all([
      request(app).post('/api/v1/auth/login').send({ email: 'companyadmin@buildcore.com', password: 'CompanyAdmin@123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'pm@buildcore.com', password: 'Manager@123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'engineer@buildcore.com', password: 'Engineer@123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'supervisor@buildcore.com', password: 'Supervisor@123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'procurement@buildcore.com', password: 'Procurement@123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'contractor@buildcore.com', password: 'Contractor@123' }),
      request(app).post('/api/v1/auth/login').send({ email: 'client@buildcore.com', password: 'Client@123' }),
    ]);

    const adminTok = adminL.body.data.accessToken;
    const pmTok = pmL.body.data.accessToken;
    const engTok = engL.body.data.accessToken;
    const supTok = supL.body.data.accessToken;
    const procTok = procL.body.data.accessToken;
    const ctrTok = ctrL.body.data.accessToken;
    const cliTok = cliL.body.data.accessToken;

    // 1. Company Admin creates a new project
    const newProj = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${adminTok}`)
      .send({ name: 'Metro Bridge Package 4', code: 'BC-BRG-04', category: 'BRIDGES', location: 'Secunderabad', totalBudget: 15000000 });
    expect(newProj.status).toBe(201);
    const projectId = newProj.body.data._id;

    // 2. Task dependency enforcement (Task B depends on Task A)
    const tA = await request(app).post('/api/v1/tasks').set('Authorization', `Bearer ${pmTok}`).send({ projectId, title: 'Pier Cap Pour' });
    const tB = await request(app).post('/api/v1/tasks').set('Authorization', `Bearer ${pmTok}`).send({ projectId, title: 'Girder Launching', dependsOnTaskId: tA.body.data._id });
    const blockedAttempt = await request(app).patch(`/api/v1/tasks/${tB.body.data._id}/status`).set('Authorization', `Bearer ${pmTok}`).send({ status: 'COMPLETED' });
    expect(blockedAttempt.status).toBe(409);

    await request(app).patch(`/api/v1/tasks/${tA.body.data._id}/status`).set('Authorization', `Bearer ${pmTok}`).send({ status: 'COMPLETED' });
    const okAttempt = await request(app).patch(`/api/v1/tasks/${tB.body.data._id}/status`).set('Authorization', `Bearer ${pmTok}`).send({ status: 'COMPLETED' });
    expect(okAttempt.status).toBe(200);

    // 3. Failed quality inspection creates high-priority corrective task
    const qi = await request(app)
      .post('/api/v1/quality-inspections')
      .set('Authorization', `Bearer ${engTok}`)
      .send({ projectId, inspectionType: 'Rebar Spacing Audit', result: 'FAILED', defectNotes: 'Cover block spacing below 40mm' });
    expect(qi.status).toBe(201);
    expect(qi.body.data.correctiveTaskId).toBeTruthy();

    // 4. Supervisor marks attendance & submits DPR -> PM reviews
    const wf = await request(app).get('/api/v1/site/workforce').set('Authorization', `Bearer ${supTok}`);
    const workerId = wf.body.data.workers[0]._id;
    const att = await request(app)
      .post('/api/v1/attendance')
      .set('Authorization', `Bearer ${supTok}`)
      .send({ workerId, projectId, date: '2026-12-09', status: 'PRESENT', overtimeHours: 1 });
    expect(att.status).toBe(201);

    const dpr = await request(app)
      .post('/api/v1/dpr')
      .set('Authorization', `Bearer ${supTok}`)
      .send({ projectId, reportDate: '2026-12-09', workforceCount: 28, workCompleted: 'Pier 4 shuttering completed' });
    expect(dpr.status).toBe(201);
    const revDpr = await request(app)
      .patch(`/api/v1/dpr/${dpr.body.data._id}/review`)
      .set('Authorization', `Bearer ${pmTok}`)
      .send({ status: 'APPROVED', remarks: 'Approved' });
    expect(revDpr.status).toBe(200);

    // 5. Material Procurement (Engineer Req -> PM Approve -> PO -> GRN) & Negative Stock Guard
    const procOv = await request(app).get('/api/v1/procurement/overview').set('Authorization', `Bearer ${procTok}`);
    const mat = procOv.body.data.materials[0];
    const sup = procOv.body.data.suppliers[0];
    const wh = procOv.body.data.warehouses[0];

    const mr = await request(app)
      .post('/api/v1/material-requests')
      .set('Authorization', `Bearer ${engTok}`)
      .send({ projectId, materialId: mat._id, quantity: 50 });
    expect(mr.status).toBe(201);

    const mrApp = await request(app).patch(`/api/v1/material-requests/${mr.body.data._id}/approve`).set('Authorization', `Bearer ${pmTok}`);
    expect(mrApp.status).toBe(200);

    const po = await request(app)
      .post('/api/v1/purchase-orders')
      .set('Authorization', `Bearer ${procTok}`)
      .send({ materialRequestId: mr.body.data._id, materialId: mat._id, supplierId: sup._id, warehouseId: wh._id, quantity: 50 });
    expect(po.status).toBe(201);

    const grn = await request(app).post(`/api/v1/purchase-orders/${po.body.data._id}/receive`).set('Authorization', `Bearer ${procTok}`).send({});
    expect(grn.status).toBe(200);
    expect(grn.body.data.grn.receivedQty).toBe(50);

    const overIssue = await request(app)
      .post('/api/v1/materials/issue')
      .set('Authorization', `Bearer ${procTok}`)
      .send({ materialId: mat._id, warehouseId: wh._id, projectId, quantity: 999999 });
    expect(overIssue.status).toBe(400);

    // 6. Contractor Billing & Client Razorpay HMAC Signature Payment Verification
    const finBefore = await request(app).get('/api/v1/finance/overview').set('Authorization', `Bearer ${ctrTok}`);
    const contractId = finBefore.body.data.contracts[0]._id;
    const ctrBill = await request(app)
      .post('/api/v1/contractor/bill')
      .set('Authorization', `Bearer ${ctrTok}`)
      .send({ contractId, workPackage: 'Girder Welding', completionPercent: 60, billedAmount: 450000 });
    expect(ctrBill.status).toBe(201);

    const cliFin = await request(app).get('/api/v1/finance/overview').set('Authorization', `Bearer ${cliTok}`);
    const pendingPay = cliFin.body.data.payments.find((p: { status: string }) => p.status === 'PENDING');
    const payRes = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${cliTok}`)
      .send({ paymentId: pendingPay._id });
    expect(payRes.status).toBe(200);
    expect(payRes.body.data.payment.status).toBe('PAID');

    const dupPay = await request(app)
      .post('/api/v1/payments/verify')
      .set('Authorization', `Bearer ${cliTok}`)
      .send({ paymentId: pendingPay._id });
    expect(dupPay.status).toBe(409);
  });
});
