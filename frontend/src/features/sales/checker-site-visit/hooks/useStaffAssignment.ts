import { useMemo } from 'react';

import type { RiskLevel } from '../types';

export function useStaffAssignment(riskLevel: RiskLevel | null) {
  const eligibleStaff = useMemo(() => {
    if (!riskLevel) return [];
    return [];
  }, [riskLevel]);

  const eligibleBranches = useMemo(() => [], []);

  return { eligibleStaff, eligibleBranches };
}
