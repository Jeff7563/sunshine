// RegionAPI: Hook layer
// File: audit\hook.ts
// Purpose: Provide simple state helpers for Audit data.

import { useEffect, useState } from 'react';
import { auditAPI } from './api';
import type { AuditLoginHistory, AuditLoginHistorySummary, AuditLoginHistoryDailySummary, AuditLoginHistoryHourlySummary } from './types';

// ─── useLoginHistorySummary ──────────────────────────────────────────────────
// Monthly login counts for the last 12 months (dashboard chart)

export const useLoginHistorySummary = (userId?: number) => {
  const [data, setData] = useState<AuditLoginHistorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await auditAPI.getLoginHistorySummary(userId);
      setData(result);
    } catch (err) {
      console.error('Error fetching login history summary:', err);
      setError('Failed to fetch login history summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refetch(); }, [userId]);

  return { data, loading, error, refetch };
};

// ─── useLoginHistoryDailySummary ─────────────────────────────────────────────
// Daily login counts for the last 30 days (dashboard chart)

export const useLoginHistoryDailySummary = (userId?: number) => {
  const [data, setData] = useState<AuditLoginHistoryDailySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await auditAPI.getLoginHistoryDailySummary(userId);
      setData(result);
    } catch (err) {
      console.error('Error fetching daily login history summary:', err);
      setError('Failed to fetch daily login history summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refetch(); }, [userId]);

  return { data, loading, error, refetch };
};

// ─── useLoginHistoryHourlySummary ─────────────────────────────────────────────
// Hourly login counts for the last 24 hours (dashboard chart)

export const useLoginHistoryHourlySummary = (userId?: number) => {
  const [data, setData] = useState<AuditLoginHistoryHourlySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await auditAPI.getLoginHistoryHourlySummary(userId);
      setData(result);
    } catch (err) {
      console.error('Error fetching hourly login history summary:', err);
      setError('Failed to fetch hourly login history summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refetch(); }, [userId]);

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
