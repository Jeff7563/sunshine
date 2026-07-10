import { rptFoldersAPI, rptTemplatesAPI } from './api';
import type {
  RptFolderRecord,
  UpsertFolderUpsertPayload,
  RptListQuery,
  RptTemplateRecord,
  RptTemplateSummary,
  UpsertTemplateUpsertPayload,
} from './types';
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export const useRptFolders = () => {

      const queryClient = useQueryClient();
      const queryKey = ['rptFolders'];

      const query = useQuery({
        queryKey,
        queryFn: () => rptFoldersAPI.list(),
      });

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
  return { data: query.data || [], loading: query.isLoading, error: query.isError ? 'เกิดข้อผิดพลาด' : null, refetch: query.refetch, saveFolder, deleteFolder };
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
