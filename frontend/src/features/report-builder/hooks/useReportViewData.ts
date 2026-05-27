import { useMemo, useState } from 'react';

export type DataRow = Record<string, unknown>;
export type DataStatus = 'idle' | 'loading' | 'ready' | 'error';

export const useReportViewData = (endpoint: string) => {
  const [dataStatus, setDataStatus] = useState<DataStatus>('idle');
  const [dataError, setDataError] = useState('');
  const [viewRows, setViewRows] = useState<DataRow[]>([]);

  const dataColumns = useMemo(() => {
    const firstRow = viewRows[0];
    if (!firstRow) {
      return [];
    }
    return Object.keys(firstRow);
  }, [viewRows]);

  const loadViewData = async () => {
    setDataStatus('loading');
    setDataError('');
    try {
      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const payload = await response.json();
      const rows = Array.isArray(payload?.rows)
        ? payload.rows
        : Array.isArray(payload)
          ? payload
          : [];
      setViewRows(rows as DataRow[]);
      setDataStatus('ready');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch';
      setDataError(`${message}. Check endpoint ${endpoint}`);
      setDataStatus('error');
      setViewRows([]);
    }
  };

  return {
    dataColumns,
    dataError,
    dataStatus,
    loadViewData,
    viewRows,
  };
};
