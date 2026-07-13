import { useQuery } from '@tanstack/react-query';
import { auditLoginHistoryAPI } from './api';

// ─── useLoginHistorySummary ──────────────────────────────────────────────────
// Monthly login counts for the last 12 months (dashboard chart)

export const useLoginHistorySummary = (userId?: number) => {
  const query = useQuery({
    queryKey: ['loginHistorySummary', userId],
    queryFn: () => auditLoginHistoryAPI.getLoginHistorySummary(userId),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'Failed to fetch login history summary' : null,
    refetch: query.refetch,
  };
};

// ─── useLoginHistoryDailySummary ─────────────────────────────────────────────
// Daily login counts for the last 30 days (dashboard chart)

export const useLoginHistoryDailySummary = (userId?: number) => {
  const query = useQuery({
    queryKey: ['loginHistoryDailySummary', userId],
    queryFn: () => auditLoginHistoryAPI.getLoginHistoryDailySummary(userId),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'Failed to fetch daily login history summary' : null,
    refetch: query.refetch,
  };
};

// ─── useLoginHistoryHourlySummary ─────────────────────────────────────────────
// Hourly login counts for the last 24 hours (dashboard chart)

export const useLoginHistoryHourlySummary = (userId?: number) => {
  const query = useQuery({
    queryKey: ['loginHistoryHourlySummary', userId],
    queryFn: () => auditLoginHistoryAPI.getLoginHistoryHourlySummary(userId),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'Failed to fetch hourly login history summary' : null,
    refetch: query.refetch,
  };
};

// ─── useLoginHistory ─────────────────────────────────────────────────────────
// Recent login records for audit log table

export const useLoginHistory = (limit = 50) => {
  const query = useQuery({
    queryKey: ['loginHistory', limit],
    queryFn: () => auditLoginHistoryAPI.getLoginHistory(limit),
  });

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'Failed to fetch login history' : null,
    refetch: query.refetch,
  };
};
