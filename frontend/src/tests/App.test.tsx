import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../App';

vi.mock('../services/api', () => ({
  api: {
    get: vi.fn().mockResolvedValue({ data: { data: {} } }),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

describe('BUILDCORE Frontend', () => {
  it('renders landing portal with all 8 role login shortcuts', () => {
    render(<App />);
    expect(screen.getAllByText(/BUILDCORE/i).length).toBeGreaterThan(0);
    expect(screen.getByText('Super Admin')).toBeInTheDocument();
    expect(screen.getByText('Company Admin')).toBeInTheDocument();
    expect(screen.getByText('Project Manager')).toBeInTheDocument();
    expect(screen.getByText('Site Engineer')).toBeInTheDocument();
    expect(screen.getByText('Site Supervisor')).toBeInTheDocument();
    expect(screen.getByText('Contractor')).toBeInTheDocument();
    expect(screen.getByText('Procurement Mgr')).toBeInTheDocument();
    expect(screen.getByText('Client Owner')).toBeInTheDocument();
  });
});
