/**
 * Migrate simple PD lookup api.ts to createPdLookupCrudApi.
 * Run: node frontend/scripts/migrate-pd-lookup-apis.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pdRoot = path.join(__dirname, '../src/regionAPI/pd');

const PD_LOOKUP_APIS = [
  {
    folder: 'pd_product_color',
    exportName: 'pdProductColorAPI',
    recordType: 'PdProductColorRecord',
    formType: 'PdProductColorUpsertPayload',
    endpoint: '/api/pd/pd_product_setup_color/colors',
    label: 'color',
    methods: { list: 'listColors', create: 'createColor', update: 'updateColor', delete: 'deleteColor' },
  },
  {
    folder: 'pd_product_grade',
    exportName: 'pdProductGradeAPI',
    recordType: 'PdProductGradeRecord',
    formType: 'PdProductGradeUpsertPayload',
    endpoint: '/api/pd/pd_product_setup_grade/grades',
    label: 'grade',
    methods: { list: 'listGrades', create: 'createGrade', update: 'updateGrade', delete: 'deleteGrade' },
  },
  {
    folder: 'pd_product_condition',
    exportName: 'pdProductConditionAPI',
    recordType: 'PdProductConditionRecord',
    formType: 'PdProductConditionUpsertPayload',
    endpoint: '/api/pd/pd_product_setup_condition/conditions',
    label: 'condition',
    methods: { list: 'listConditions', create: 'createCondition', update: 'updateCondition', delete: 'deleteCondition' },
  },
  {
    folder: 'pd_product_design_style',
    exportName: 'pdProductDesignStyleAPI',
    recordType: 'PdProductDesignStyleRecord',
    formType: 'PdProductDesignStyleUpsertPayload',
    endpoint: '/api/pd/pd_product_setup_design_style/design-styles',
    label: 'design style',
    methods: { list: 'listDesignStyles', create: 'createDesignStyle', update: 'updateDesignStyle', delete: 'deleteDesignStyle' },
  },
  {
    folder: 'pd_product_style',
    exportName: 'pdProductStyleAPI',
    recordType: 'PdProductStyleRecord',
    formType: 'PdProductStyleUpsertPayload',
    endpoint: '/api/pd-product-styles',
    label: 'style',
    methods: { list: 'listStyles', create: 'createStyle', update: 'updateStyle', delete: 'deleteStyle' },
  },
  {
    folder: 'pd_product_status',
    exportName: 'pdProductStatusAPI',
    recordType: 'PdProductStatusRecord',
    formType: 'PdProductStatusUpsertPayload',
    endpoint: '/api/pd/pd_product_setup_status/statuses',
    label: 'status',
    methods: { list: 'listStatuses', create: 'createStatus', update: 'updateStatus', delete: 'deleteStatus' },
  },
  {
    folder: 'pd_product_size',
    exportName: 'pdProductSizeAPI',
    recordType: 'PdProductSizeRecord',
    formType: 'PdProductSizeUpsertPayload',
    endpoint: '/api/pd/pd_product_setup_size/sizes',
    label: 'size',
    methods: { list: 'listSizes', create: 'createSize', update: 'updateSize', delete: 'deleteSize' },
  },
  {
    folder: 'pd_product_sub_types',
    exportName: 'pdProductSubTypesAPI',
    recordType: 'PdProductSubTypesRecord',
    formType: 'PdProductSubTypesUpsertPayload',
    endpoint: '/api/pd/pd_product_setup_sub_type/sub-types',
    label: 'sub type',
    methods: { list: 'listSubTypes', create: 'createSubType', update: 'updateSubType', delete: 'deleteSubType' },
  },
  {
    folder: 'pd_product_consumable_types',
    exportName: 'pdProductConsumableTypesAPI',
    recordType: 'PdProductConsumableTypesRecord',
    formType: 'PdProductConsumableTypesUpsertPayload',
    endpoint: '/api/pd-product-consumable-types',
    label: 'consumable',
    methods: { list: 'listConsumables', create: 'createConsumable', update: 'updateConsumable', delete: 'deleteConsumable' },
  },
  {
    folder: 'pd_product_discontinued_types',
    exportName: 'pdProductDiscontinuedTypesAPI',
    recordType: 'PdProductDiscontinuedTypesRecord',
    formType: 'PdProductDiscontinuedTypesUpsertPayload',
    endpoint: '/api/pd-product-discontinued-types',
    label: 'discontinued type',
    methods: { list: 'listDiscontinuedTypes', create: 'createDiscontinuedType', update: 'updateDiscontinuedType', delete: 'deleteDiscontinuedType' },
  },
];

function generateApi(entry) {
  const m = entry.methods;
  return `import { createPdLookupCrudApi } from '../createPdLookupCrudApi';
import type { ${entry.recordType}, ${entry.formType} } from './types';

export const ${entry.exportName} = createPdLookupCrudApi<${entry.recordType}, ${entry.formType}>(
  '${entry.endpoint}',
  '${entry.label}',
  {
    list: '${m.list}',
    create: '${m.create}',
    update: '${m.update}',
    delete: '${m.delete}',
  },
);
`;
}

let count = 0;
for (const entry of PD_LOOKUP_APIS) {
  const apiPath = path.join(pdRoot, entry.folder, 'api.ts');
  if (!fs.existsSync(apiPath)) {
    console.warn('SKIP missing:', entry.folder);
    continue;
  }
  fs.writeFileSync(apiPath, generateApi(entry));
  console.log('MIGRATED:', entry.folder);
  count++;
}
console.log(`Done. Migrated ${count} PD lookup APIs.`);
