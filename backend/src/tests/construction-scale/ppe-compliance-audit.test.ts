import { computePpeComplianceAudit } from '../../modules/construction-scale/ppe-compliance-audit';

describe('computePpeComplianceAudit', () => {
  it('computes ratio KPI against 98% SLA benchmark', () => {
    expect(computePpeComplianceAudit(100.0, 100).meetsTarget).toBe(true);
    expect(computePpeComplianceAudit(90, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computePpeComplianceAudit(10, 0)).toThrow('auditedWorkers');
  });
});
