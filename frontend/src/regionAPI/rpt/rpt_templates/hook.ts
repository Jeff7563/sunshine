import { useQuery, useQueryClient } from '@tanstack/react-query';
import { rptFoldersAPI, rptTemplatesAPI } from './api';
import type {
  RptFolderRecord,
  UpsertFolderUpsertPayload,
  RptListQuery,
  RptTemplateRecord,
  UpsertTemplateUpsertPayload,
} from './types';

export const useRptFolders = () => {
  const queryClient = useQueryClient();
  const queryKey = ['rptFolders'];

  const query = useQuery({
    queryKey,
    queryFn: () => rptFoldersAPI.list(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const saveFolder = async (payload: UpsertFolderUpsertPayload, id?: number): Promise<RptFolderRecord> => {
    const result = id ? await rptFoldersAPI.update(id, payload) : await rptFoldersAPI.create(payload);
    await invalidate();
    return result;
  };

  const deleteFolder = async (id: number): Promise<void> => {
    await rptFoldersAPI.delete(id);
    await invalidate();
  };

  return {
    data: query.data ?? [],
    loading: query.isLoading,
    error: query.isError ? 'ไม่สามารถดึงข้อมูลโฟลเดอร์ได้' : null,
    refetch: query.refetch,
    saveFolder,
    deleteFolder,
  };
};

export const useRptTemplates = (query?: RptListQuery) => {
  const queryClient = useQueryClient();
  const queryKey = ['rptTemplates', query];

  const templatesQuery = useQuery({
    queryKey,
    queryFn: () => rptTemplatesAPI.list(query),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['rptTemplates'] });

  const saveTemplate = async (payload: UpsertTemplateUpsertPayload, id?: number): Promise<RptTemplateRecord> => {
    const result = id ? await rptTemplatesAPI.update(id, payload) : await rptTemplatesAPI.create(payload);
    await invalidate();
    return result;
  };

  const deleteTemplate = async (id: number): Promise<void> => {
    await rptTemplatesAPI.delete(id);
    await invalidate();
  };

  return {
    data: templatesQuery.data ?? [],
    loading: templatesQuery.isLoading,
    error: templatesQuery.isError ? 'ไม่สามารถดึงข้อมูล template ได้' : null,
    refetch: templatesQuery.refetch,
    saveTemplate,
    deleteTemplate,
  };
};
