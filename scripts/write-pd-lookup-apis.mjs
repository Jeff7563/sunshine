import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pdRoot = path.join(__dirname, '../frontend/src/regionAPI/pd');

const entities = [
  {
    dir: 'pd_product_color',
    exportName: 'pdProductColorAPI',
    endpoint: '/api/pd/pd_product_setup_color/colors',
    recordType: 'PdProductColorRecord',
    payloadType: 'PdProductColorUpsertPayload',
    list: 'listColors',
    create: 'createColor',
    update: 'updateColor',
    delete: 'deleteColor',
    label: 'color',
  },
  {
    dir: 'pd_product_condition',
    exportName: 'pdProductConditionAPI',
    endpoint: '/api/pd/pd_product_setup_condition/conditions',
    recordType: 'PdProductConditionRecord',
    payloadType: 'PdProductConditionUpsertPayload',
    list: 'listConditions',
    create: 'createCondition',
    update: 'updateCondition',
    delete: 'deleteCondition',
    label: 'condition',
  },
  {
    dir: 'pd_product_consumable_types',
    exportName: 'pdProductConsumableTypesAPI',
    endpoint: '/api/pd-product-consumable-types',
    recordType: 'PdProductConsumableTypesRecord',
    payloadType: 'PdProductConsumableTypesUpsertPayload',
    list: 'listConsumables',
    create: 'createConsumable',
    update: 'updateConsumable',
    delete: 'deleteConsumable',
    label: 'consumable type',
  },
  {
    dir: 'pd_product_design_style',
    exportName: 'pdProductDesignStyleAPI',
    endpoint: '/api/pd/pd_product_setup_design_style/design-styles',
    recordType: 'PdProductDesignStyleRecord',
    payloadType: 'PdProductDesignStyleUpsertPayload',
    list: 'listDesignStyles',
    create: 'createDesignStyle',
    update: 'updateDesignStyle',
    delete: 'deleteDesignStyle',
    label: 'design style',
  },
  {
    dir: 'pd_product_discontinued_types',
    exportName: 'pdProductDiscontinuedTypesAPI',
    endpoint: '/api/pd-product-discontinued-types',
    recordType: 'PdProductDiscontinuedTypesRecord',
    payloadType: 'PdProductDiscontinuedTypesUpsertPayload',
    list: 'listDiscontinuedTypes',
    create: 'createDiscontinuedType',
    update: 'updateDiscontinuedType',
    delete: 'deleteDiscontinuedType',
    label: 'discontinued type',
  },
  {
    dir: 'pd_product_grade',
    exportName: 'pdProductGradeAPI',
    endpoint: '/api/pd/pd_product_setup_grade/grades',
    recordType: 'PdProductGradeRecord',
    payloadType: 'PdProductGradeUpsertPayload',
    list: 'listGrades',
    create: 'createGrade',
    update: 'updateGrade',
    delete: 'deleteGrade',
    label: 'grade',
  },
  {
    dir: 'pd_product_size',
    exportName: 'pdProductSizeAPI',
    endpoint: '/api/pd/pd_product_setup_size/sizes',
    recordType: 'PdProductSizeRecord',
    payloadType: 'PdProductSizeUpsertPayload',
    list: 'listSizes',
    create: 'createSize',
    update: 'updateSize',
    delete: 'deleteSize',
    label: 'size',
  },
  {
    dir: 'pd_product_status',
    exportName: 'pdProductStatusAPI',
    endpoint: '/api/pd/pd_product_setup_status/statuses',
    recordType: 'PdProductStatusRecord',
    payloadType: 'PdProductStatusUpsertPayload',
    list: 'listStatuses',
    create: 'createStatus',
    update: 'updateStatus',
    delete: 'deleteStatus',
    label: 'status',
  },
  {
    dir: 'pd_product_style',
    exportName: 'pdProductStyleAPI',
    endpoint: '/api/pd-product-styles',
    recordType: 'PdProductStyleRecord',
    payloadType: 'PdProductStyleUpsertPayload',
    list: 'listStyles',
    create: 'createStyle',
    update: 'updateStyle',
    delete: 'deleteStyle',
    label: 'style',
  },
  {
    dir: 'pd_product_sub_types',
    exportName: 'pdProductSubTypesAPI',
    endpoint: '/api/pd/pd_product_setup_sub_type/sub-types',
    recordType: 'PdProductSubTypesRecord',
    payloadType: 'PdProductSubTypesUpsertPayload',
    list: 'listSubTypes',
    create: 'createSubType',
    update: 'updateSubType',
    delete: 'deleteSubType',
    label: 'sub type',
  },
];

function buildApi(entity) {
  const fail = (action) => `Failed to ${action} ${entity.label}`;

  return `import { requestJson } from '../../shared';
import { type PdApiResponse, unwrapPdRow, unwrapPdRows } from '../pd_shared';
import type { ${entity.recordType}, ${entity.payloadType} } from './types';

const ENDPOINT = '${entity.endpoint}';

export const ${entity.exportName} = {
  ${entity.list}: async (): Promise<${entity.recordType}[]> => {
    const res = await requestJson<PdApiResponse<${entity.recordType}[]> | ${entity.recordType}[]>(
      ENDPOINT,
      { method: 'GET' },
      '${fail('fetch')}',
    );
    return unwrapPdRows(res);
  },

  ${entity.create}: async (payload: ${entity.payloadType}): Promise<${entity.recordType}> => {
    const res = await requestJson<PdApiResponse<${entity.recordType}> | ${entity.recordType}>(
      ENDPOINT,
      { method: 'POST', body: JSON.stringify(payload) },
      '${fail('create')}',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('${fail('create')}');
    return row;
  },

  ${entity.update}: async (id: number, payload: ${entity.payloadType}): Promise<${entity.recordType}> => {
    const res = await requestJson<PdApiResponse<${entity.recordType}> | ${entity.recordType}>(
      \`\${ENDPOINT}/\${id}\`,
      { method: 'PUT', body: JSON.stringify(payload) },
      '${fail('update')}',
    );
    const row = unwrapPdRow(res);
    if (!row) throw new Error('${fail('update')}');
    return row;
  },

  ${entity.delete}: async (id: number): Promise<void> => {
    await requestJson<unknown>(
      \`\${ENDPOINT}/\${id}\`,
      { method: 'DELETE' },
      '${fail('delete')}',
    );
  },
};
`;
}

for (const entity of entities) {
  const apiPath = path.join(pdRoot, entity.dir, 'api.ts');
  fs.writeFileSync(apiPath, buildApi(entity), 'utf8');
  console.log('Wrote', entity.dir);
}
