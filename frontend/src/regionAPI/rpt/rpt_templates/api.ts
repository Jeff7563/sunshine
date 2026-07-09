import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type {
  RptFolderRecord,
  UpsertFolderUpsertPayload,
  RptListQuery,
  RptTemplateRecord,
  RptTemplateSummary,
  UpsertTemplateUpsertPayload,
} from './types';

const FOLDER_ENDPOINT = '/api/rpt/folders';
const TEMPLATE_ENDPOINT = '/api/rpt/templates';

export const rptFoldersAPI = {
  list: async (): Promise<RptFolderRecord[]> => {
    const res = await requestJson<ApiResponse<RptFolderRecord[]>>(
      FOLDER_ENDPOINT, { method: 'GET' }, 'Failed to fetch folders'
    );
    return unwrapRows(res);
  },

  create: async (payload: UpsertFolderUpsertPayload): Promise<RptFolderRecord> => {
    const res = await requestJson<ApiResponse<RptFolderRecord>>(
      FOLDER_ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create folder'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create folder');
    return row;
  },

  update: async (id: number, payload: UpsertFolderUpsertPayload): Promise<RptFolderRecord> => {
    const res = await requestJson<ApiResponse<RptFolderRecord>>(
      `${FOLDER_ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update folder'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update folder');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${FOLDER_ENDPOINT}/${id}`, { method: 'DELETE' }, 'Failed to delete folder'
    );
  },
};

export const rptTemplatesAPI = {
  list: async (query?: RptListQuery): Promise<RptTemplateSummary[]> => {
    const params = new URLSearchParams();
    if (query?.folderId != null) params.set('folder_id', String(query.folderId));
    if (query?.tag) params.set('tag', query.tag);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await requestJson<ApiResponse<RptTemplateSummary[]>>(
      `${TEMPLATE_ENDPOINT}${qs}`, { method: 'GET' }, 'Failed to fetch templates'
    );
    return unwrapRows(res);
  },

  getById: async (id: number): Promise<RptTemplateRecord | null> => {
    const res = await requestJson<ApiResponse<RptTemplateRecord>>(
      `${TEMPLATE_ENDPOINT}/${id}`, { method: 'GET' }, 'Failed to fetch template'
    );
    return unwrapRow(res) ?? null;
  },

  create: async (payload: UpsertTemplateUpsertPayload): Promise<RptTemplateRecord> => {
    const res = await requestJson<ApiResponse<RptTemplateRecord>>(
      TEMPLATE_ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      'Failed to create template'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to create template');
    return row;
  },

  update: async (id: number, payload: UpsertTemplateUpsertPayload): Promise<RptTemplateRecord> => {
    const res = await requestJson<ApiResponse<RptTemplateRecord>>(
      `${TEMPLATE_ENDPOINT}/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      'Failed to update template'
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('Failed to update template');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      `${TEMPLATE_ENDPOINT}/${id}`, { method: 'DELETE' }, 'Failed to delete template'
    );
  },
};
