import { useMemo } from 'react';

import type { AssignableStaff, RiskLevel } from '../types';

export function useStaffAssignment(riskLevel: RiskLevel | null) {
  const eligibleStaff = useMemo<AssignableStaff[]>(() => {
    if (!riskLevel) return [];
    return [];
  }, [riskLevel]);

  const eligibleBranches = useMemo<string[]>(() => [], []);

  return { eligibleStaff, eligibleBranches };
}
