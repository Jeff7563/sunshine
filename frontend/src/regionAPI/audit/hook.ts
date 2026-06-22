// RegionAPI: Hook layer
// File: audit\hook.ts
// Purpose: Provide simple state helpers for Audit data.

import { useEffect, useState } from 'react';
import { auditAPI } from './api';
import type { AuditLoginHistory, AuditLoginHistorySummary } from './types';

// ─── useLoginHistorySummary ──────────────────────────────────────────────────
// Monthly login counts for the last 12 months (dashboard chart)

export const useLoginHistorySummary = () => {
  const [data, setData] = useState<AuditLoginHistorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await auditAPI.getLoginHistorySummary();
      setData(result);
    } catch (err) {
      console.error('Error fetching login history summary:', err);
      setError('Failed to fetch login history summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refetch(); }, []);

  return { data, loading, error, refetch };
};

// ─── useLoginHistory ─────────────────────────────────────────────────────────
// Recent login records for audit log table

export const useLoginHistory = (limit = 50) => {
  const [data, setData] = useState<AuditLoginHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await auditAPI.getLoginHistory(limit);
      setData(result);
    } catch (err) {
      console.error('Error fetching login history:', err);
      setError('Failed to fetch login history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refetch(); }, [limit]);

  return { data, loading, error, refetch };
};
