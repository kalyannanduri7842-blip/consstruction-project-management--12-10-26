import { computeEquipmentUptimeKpi } from '../../modules/construction-scale/equipment-uptime-kpi';

describe('computeEquipmentUptimeKpi', () => {
  it('computes ratio KPI against 96% SLA benchmark', () => {
    expect(computeEquipmentUptimeKpi(100.0, 100).meetsTarget).toBe(true);
    expect(computeEquipmentUptimeKpi(88, 100).meetsTarget).toBe(false);
  });

  it('rejects zero or negative denominator', () => {
    expect(() => computeEquipmentUptimeKpi(10, 0)).toThrow('scheduledHours');
  });
});
