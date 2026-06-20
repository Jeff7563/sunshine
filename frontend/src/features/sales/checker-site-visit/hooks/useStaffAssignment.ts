import { useMemo } from 'react';
import { MOCK_STAFF } from '../mockData';
import type { RiskLevel } from '../types';

export function useStaffAssignment(riskLevel: RiskLevel | null) {
  const eligibleStaff = useMemo(() => {
    if (!riskLevel) return [];
    return MOCK_STAFF.filter((s) => s.role === 'checker' && s.available);
  }, [riskLevel]);

  const eligibleBranches = useMemo(() => {
    return Array.from(
      new Set(MOCK_STAFF.filter((s) => s.role === 'branch_staff').map((s) => s.branch))
    );
  }, []);

  return { eligibleStaff, eligibleBranches };
}
