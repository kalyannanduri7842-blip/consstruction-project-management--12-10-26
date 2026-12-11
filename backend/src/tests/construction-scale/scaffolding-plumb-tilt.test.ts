import { evaluateScaffoldingPlumbTilt } from '../../modules/construction-scale/scaffolding-plumb-tilt';

describe('evaluateScaffoldingPlumbTilt', () => {
  it('classifies NORMAL, WARNING (>= 6), and CRITICAL (>= 12) mm/m', () => {
    expect(evaluateScaffoldingPlumbTilt(3.6).severity).toBe('NORMAL');
    expect(evaluateScaffoldingPlumbTilt(9.0).severity).toBe('WARNING');
    const crit = evaluateScaffoldingPlumbTilt(14.4);
    expect(crit.severity).toBe('CRITICAL');
    expect(crit.actionRequired).toBe(true);
  });

  it('rejects negative or non-finite readings', () => {
    expect(() => evaluateScaffoldingPlumbTilt(-1)).toThrow('tiltMmPerM');
  });
});
