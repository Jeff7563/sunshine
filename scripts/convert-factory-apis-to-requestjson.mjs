import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '../frontend/src/regionAPI');

function convertCtmApi(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  if (!content.includes('createCtmCrudApi')) return false;

  const typeImport = content.match(/import type \{ ([^}]+) \} from '\.\/types'/);
  if (!typeImport) throw new Error(`Missing types import: ${filePath}`);

  const [recordType, payloadType] = typeImport[1].split(',').map((s) => s.trim());
  const backendMatch = content.match(/interface (Backend\w+) \{[\s\S]*?\n\}/);
  const mapperMatch = content.match(/const (to\w+Record) = [\s\S]*?\}\);/);
  const factoryMatch = content.match(
    /export const (\w+) = createCtmCrudApi[\s\S]*?'([^']+)',\s*'([^']+)',\s*\{[\s\S]*?getAll: '([^']+)',\s*create: '([^']+)',\s*update: '([^']+)',\s*delete: '([^']+)',/,
  );

  if (!backendMatch || !mapperMatch || !factoryMatch) {
    throw new Error(`Failed to parse CTM api: ${filePath}`);
  }

  const backendInterface = backendMatch[0];
  const mapperFn = mapperMatch[0];
  const [, exportName, endpoint, resourceLabel, listMethod, createMethod, updateMethod, deleteMethod] = factoryMatch;
  const backendType = backendMatch[1];
  const mapperName = mapperMatch[1];
  const fail = (action) => `Failed to ${action} ${resourceLabel}`;

  const next = `import { requestJson } from '../../shared';
import { unwrapRow, unwrapRows, type ApiResponse } from '../../og/shared';
import type { ${recordType}, ${payloadType} } from './types';

${backendInterface}

${mapperFn}

const ENDPOINT = '${endpoint}';

export const ${exportName} = {
  ${listMethod}: async (): Promise<${recordType}[]> => {
    const res = await requestJson<ApiResponse<${backendType}[]> | ${backendType}[]>(
      ENDPOINT,
      { method: 'GET' },
      '${fail('fetch')}',
    );
    return unwrapRows(res).map(${mapperName});
  },

  ${createMethod}: async (payload: ${payloadType}): Promise<${recordType}> => {
    const res = await requestJson<ApiResponse<${backendType}> | ${backendType}>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      '${fail('create')}',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('${fail('create')}');
    return ${mapperName}(row);
  },

  ${updateMethod}: async (id: number, payload: ${payloadType}): Promise<${recordType}> => {
    const res = await requestJson<ApiResponse<${backendType}> | ${backendType}>(
      \`\${ENDPOINT}/\${id}\`,
      { method: 'PUT', body: JSON.stringify(payload) },
      '${fail('update')}',
    );
    const row = unwrapRow(res);
    if (!row) throw new Error('${fail('update')}');
    return ${mapperName}(row);
  },

  ${deleteMethod}: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      \`\${ENDPOINT}/\${id}\`,
      { method: 'DELETE' },
      '${fail('delete')}',
    );
  },
};
`;

  fs.writeFileSync(filePath, next, 'utf8');
  return true;
}

const slEntities = [
  {
    file: 'sl/sl_campaign/api.ts',
    exportName: 'slCampaignAPI',
    alias: 'campaignApi',
    endpoint: '/setup-sell/campaigns',
    label: 'campaigns',
    formType: 'SlCampaignFormData',
    recordType: 'SlCampaignRecord',
  },
  {
    file: 'sl/sl_collection_zone/api.ts',
    exportName: 'slCollectionZoneAPI',
    alias: 'collectionZoneApi',
    endpoint: '/setup-sell/collection-zones',
    label: 'collection zones',
    formType: 'SlCollectionZoneFormData',
    recordType: 'SlCollectionZoneRecord',
  },
  {
    file: 'sl/sl_deposit_type/api.ts',
    exportName: 'slDepositTypeAPI',
    alias: 'depositTypeApi',
    endpoint: '/setup-sell/deposit-types',
    label: 'deposit types',
    formType: 'SlDepositTypeFormData',
    recordType: 'SlDepositTypeRecord',
  },
  {
    file: 'sl/sl_document_attachment/api.ts',
    exportName: 'slDocumentAttachmentAPI',
    alias: 'documentAttachmentApi',
    endpoint: '/setup-sell/document-attachments',
    label: 'document attachments',
    formType: 'SlDocumentAttachmentFormData',
    recordType: 'SlDocumentAttachmentRecord',
  },
  {
    file: 'sl/sl_expense_entry/api.ts',
    exportName: 'slExpenseEntryAPI',
    alias: 'expenseEntryApi',
    endpoint: '/setup-sell/expense-entries',
    label: 'expense entries',
    formType: 'SlExpenseEntryFormData',
    recordType: 'SlExpenseEntryRecord',
  },
  {
    file: 'sl/sl_other_work/api.ts',
    exportName: 'slOtherWorkAPI',
    alias: 'otherWorkApi',
    endpoint: '/setup-sell/other-work',
    label: 'other work items',
    formType: 'SlOtherWorkFormData',
    recordType: 'SlOtherWorkRecord',
  },
];

function buildSlApi(entity) {
  const fail = (action) => `Failed to ${action} ${entity.label}`;

  return `import { requestJson } from '../../shared';
import { type SlApiResponse, unwrapSlRow, unwrapSlRows } from '../sl_shared';
import type { ${entity.formType}, ${entity.recordType} } from './types';

const ENDPOINT = '${entity.endpoint}';

export const ${entity.exportName} = {
  getAll: async (): Promise<${entity.recordType}[]> => {
    const res = await requestJson<SlApiResponse<${entity.recordType}[]> | ${entity.recordType}[]>(
      ENDPOINT,
      { method: 'GET' },
      '${fail('fetch')}',
    );
    return unwrapSlRows(res);
  },

  create: async (data: ${entity.formType}): Promise<${entity.recordType}> => {
    const res = await requestJson<SlApiResponse<${entity.recordType}> | ${entity.recordType}>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(data) },
      '${fail('create')}',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('${fail('create')}');
    return row;
  },

  update: async (id: number, data: ${entity.formType}): Promise<${entity.recordType}> => {
    const res = await requestJson<SlApiResponse<${entity.recordType}> | ${entity.recordType}>(
      \`\${ENDPOINT}/\${id}\`,
      { method: 'PUT', body: JSON.stringify(data) },
      '${fail('update')}',
    );
    const row = unwrapSlRow(res);
    if (!row) throw new Error('${fail('update')}');
    return row;
  },

  delete: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      \`\${ENDPOINT}/\${id}\`,
      { method: 'DELETE' },
      '${fail('delete')}',
    );
  },
};

export { ${entity.exportName} as ${entity.alias} };
`;
}

function walkCtm(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkCtm(fullPath);
      continue;
    }
    if (entry.name !== 'api.ts') continue;
    if (convertCtmApi(fullPath)) {
      console.log('CTM', path.relative(root, fullPath));
    }
  }
}

walkCtm(path.join(root, 'ctm'));

for (const entity of slEntities) {
  const filePath = path.join(root, entity.file);
  fs.writeFileSync(filePath, buildSlApi(entity), 'utf8');
  console.log('SL', entity.file);
}
