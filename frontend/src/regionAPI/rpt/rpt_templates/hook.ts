import { useCallback, useEffect, useState } from 'react';
import { rptFoldersAPI, rptTemplatesAPI } from './api';
import type {
  RptFolderRecord,
  UpsertFolderUpsertPayload,
  RptListQuery,
  RptTemplateRecord,
  RptTemplateSummary,
  UpsertTemplateUpsertPayload,
} from './types';

export const useRptFolders = () => {
  const [data, setData] = useState<RptFolderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFolders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await rptFoldersAPI.list();
      setData(result);
      return result;
    } catch {
      setError('ไม่สามารถดึงข้อมูลโฟลเดอร์ได้');
      throw new Error('ไม่สามารถดึงข้อมูลโฟลเดอร์ได้');
    } finally {
      setLoading(false);
    }
  }, []);

  const saveFolder = useCallback(async (
    payload: UpsertFolderUpsertPayload,
    id?: number
  ): Promise<RptFolderRecord> => {
    const result = id
      ? await rptFoldersAPI.update(id, payload)
      : await rptFoldersAPI.create(payload);
    await fetchFolders();
    return result;
  }, [fetchFolders]);

  const deleteFolder = useCallback(async (id: number): Promise<void> => {
    await rptFoldersAPI.delete(id);
    await fetchFolders();
  }, [fetchFolders]);

  useEffect(() => { fetchFolders(); }, [fetchFolders]);

  return { data, loading, error, refetch: fetchFolders, saveFolder, deleteFolder };
};

export const useRptTemplates = (query?: RptListQuery) => {
  const [data, setData] = useState<RptTemplateSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTemplates = useCallback(async (q?: RptListQuery) => {
    setLoading(true);
    setError(null);
    try {
      const result = await rptTemplatesAPI.list(q ?? query);
      setData(result);
      return result;
    } catch {
      setError('ไม่สามารถดึงข้อมูล template ได้');
      throw new Error('ไม่สามารถดึงข้อมูล template ได้');
    } finally {
      setLoading(false);
    }
  }, [query]);

  const saveTemplate = useCallback(async (
    payload: UpsertTemplateUpsertPayload,
    id?: number
  ): Promise<RptTemplateRecord> => {
    const result = id
      ? await rptTemplatesAPI.update(id, payload)
      : await rptTemplatesAPI.create(payload);
    await fetchTemplates();
    return result;
  }, [fetchTemplates]);

  const deleteTemplate = useCallback(async (id: number): Promise<void> => {
    await rptTemplatesAPI.delete(id);
    await fetchTemplates();
  }, [fetchTemplates]);

  useEffect(() => { fetchTemplates(); }, [fetchTemplates]);

  return { data, loading, error, refetch: fetchTemplates, saveTemplate, deleteTemplate };
};
