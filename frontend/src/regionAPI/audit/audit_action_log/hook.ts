import { useQuery } from '@tanstack/react-query';
import { auditActionLogAPI } from './api';
import type { AuditActionLog } from './types';

export const useActionLogs = (
  filters?: { limit?: number; module_name?: string; action_type?: string; start_date?: string; end_date?: string; performed_by?: string },
  options?: { refetchInterval?: number | false },
) => {
  return useQuery({
    queryKey: ['actionLogs', filters],
    queryFn: () => auditActionLogAPI.getActionLogs(filters),
    staleTime: 1000 * 60 * 5,
    refetchInterval: options?.refetchInterval,
  });
};
