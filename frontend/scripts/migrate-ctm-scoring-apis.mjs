/**
 * Migrate CTM scoring-style api.ts to createCtmCrudApi.
 * Run: node frontend/scripts/migrate-ctm-scoring-apis.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ctmRoot = path.join(__dirname, '../src/regionAPI/ctm');

const CTM_SCORING_APIS = [
  {
    folder: 'ctm_nationality',
    exportName: 'ctmNationalityAPI',
    backendType: 'BackendCtmNationality',
    recordType: 'CtmNationalityRecord',
    formType: 'CtmNationalityUpsertPayload',
    endpoint: '/api/ctm/customer-nationalities',
    label: 'customer nationalities',
    methods: { getAll: 'listNationalities', create: 'createNationality', update: 'updateNationality', delete: 'deleteNationality' },
    mapperName: 'toCtmNationalityRecord',
  },
  {
    folder: 'ctm_marital_status',
    exportName: 'ctmMaritalStatusAPI',
    backendType: 'BackendCtmMaritalStatus',
    recordType: 'CtmMaritalStatusRecord',
    formType: 'CtmMaritalStatusUpsertPayload',
    endpoint: '/api/ctm/customer-marital-statuses',
    label: 'customer marital statuses',
    methods: { getAll: 'listMaritalStatuses', create: 'createMaritalStatus', update: 'updateMaritalStatus', delete: 'deleteMaritalStatus' },
    mapperName: 'toCtmMaritalStatusRecord',
  },
  {
    folder: 'ctm_age_range',
    exportName: 'ctmAgeRangeAPI',
    backendType: 'BackendCtmAgeRange',
    recordType: 'CtmAgeRangeRecord',
    formType: 'CtmAgeRangeUpsertPayload',
    endpoint: '/api/ctm/customer-age-ranges',
    label: 'customer age ranges',
    methods: { getAll: 'listAgeRanges', create: 'createAgeRange', update: 'updateAgeRange', delete: 'deleteAgeRange' },
    mapperName: 'toCtmAgeRangeRecord',
  },
  {
    folder: 'ctm_collateral',
    exportName: 'ctmCollateralAPI',
    backendType: 'BackendCtmCollateral',
    recordType: 'CtmCollateralRecord',
    formType: 'CtmCollateralUpsertPayload',
    endpoint: '/api/ctm/customer-collaterals',
    label: 'customer collaterals',
    methods: { getAll: 'listCollaterals', create: 'createCollateral', update: 'updateCollateral', delete: 'deleteCollateral' },
    mapperName: 'toCtmCollateralRecord',
  },
  {
    folder: 'ctm_activity',
    exportName: 'ctmActivityAPI',
    backendType: 'BackendCtmActivity',
    recordType: 'CtmActivityRecord',
    formType: 'CtmActivityUpsertPayload',
    endpoint: '/api/ctm/customer-activities',
    label: 'customer activities',
    methods: { getAll: 'listActivities', create: 'createActivity', update: 'updateActivity', delete: 'deleteActivity' },
    mapperName: 'toCtmActivityRecord',
  },
  {
    folder: 'ctm_residential_type',
    exportName: 'ctmResidentialTypeAPI',
    backendType: 'BackendCtmResidentialType',
    recordType: 'CtmResidentialTypeRecord',
    formType: 'CtmResidentialTypeUpsertPayload',
    endpoint: '/api/ctm/customer-residential-types',
    label: 'customer residential types',
    methods: { getAll: 'listResidentialTypes', create: 'createResidentialType', update: 'updateResidentialType', delete: 'deleteResidentialType' },
    mapperName: 'toCtmResidentialTypeRecord',
  },
  {
    folder: 'ctm_income_range',
    exportName: 'ctmIncomeRangeAPI',
    backendType: 'BackendCtmIncomeRange',
    recordType: 'CtmIncomeRangeRecord',
    formType: 'CtmIncomeRangeUpsertPayload',
    endpoint: '/api/ctm/customer-income-ranges',
    label: 'customer income ranges',
    methods: { getAll: 'listIncomeRanges', create: 'createIncomeRange', update: 'updateIncomeRange', delete: 'deleteIncomeRange' },
    mapperName: 'toCtmIncomeRangeRecord',
  },
  {
    folder: 'ctm_career',
    exportName: 'ctmCareerAPI',
    backendType: 'BackendCtmCareer',
    recordType: 'CtmCareerRecord',
    formType: 'CtmCareerUpsertPayload',
    endpoint: '/api/ctm/customer-careers',
    label: 'customer careers',
    methods: { getAll: 'listCareers', create: 'createCareer', update: 'updateCareer', delete: 'deleteCareer' },
    mapperName: 'toCtmCareerRecord',
  },
  {
    folder: 'ctm_complimentary_item',
    exportName: 'ctmComplimentaryItemAPI',
    backendType: 'BackendCtmComplimentaryItem',
    recordType: 'CtmComplimentaryItemRecord',
    formType: 'CtmComplimentaryItemUpsertPayload',
    endpoint: '/api/ctm/customer-complimentary-items',
    label: 'customer complimentary items',
    methods: { getAll: 'listComplimentaryItems', create: 'createComplimentaryItem', update: 'updateComplimentaryItem', delete: 'deleteComplimentaryItem' },
    mapperName: 'toCtmComplimentaryItemRecord',
  },
  {
    folder: 'ctm_identification_card_type',
    exportName: 'ctmIdentificationCardTypeAPI',
    backendType: 'BackendCtmIdentificationCardType',
    recordType: 'CtmIdentificationCardTypeRecord',
    formType: 'CtmIdentificationCardTypeUpsertPayload',
    endpoint: '/api/ctm/customer-identification-card-types',
    label: 'customer identification card types',
    methods: { getAll: 'listIdentificationCardTypes', create: 'createIdentificationCardType', update: 'updateIdentificationCardType', delete: 'deleteIdentificationCardType' },
    mapperName: 'toCtmIdentificationCardTypeRecord',
  },
];

function extractMapper(apiContent, mapperName) {
  const regex = new RegExp(
    `const ${mapperName} = \\(item: ${'\\w+'}\\): ${'\\w+'} => \\(\\{[\\s\\S]*?\\}\\);`,
  );
  const match = apiContent.match(regex);
  return match?.[0] ?? null;
}

function extractBackendInterface(apiContent, backendType) {
  const regex = new RegExp(`interface ${backendType} \\{[\\s\\S]*?\\}`);
  const match = apiContent.match(regex);
  return match?.[0] ?? null;
}

function generateApi(entry, backendInterface, mapper) {
  const m = entry.methods;
  return `import { createCtmCrudApi } from '../createCtmCrudApi';
import type { ${entry.recordType}, ${entry.formType} } from './types';

${backendInterface}

${mapper}

export const ${entry.exportName} = createCtmCrudApi<${entry.backendType}, ${entry.recordType}, ${entry.formType}>(
  '${entry.endpoint}',
  '${entry.label}',
  {
    getAll: '${m.getAll}',
    create: '${m.create}',
    update: '${m.update}',
    delete: '${m.delete}',
  },
  ${entry.mapperName},
);
`;
}

let count = 0;
for (const entry of CTM_SCORING_APIS) {
  const apiPath = path.join(ctmRoot, entry.folder, 'api.ts');
  if (!fs.existsSync(apiPath)) {
    console.warn('SKIP missing:', entry.folder);
    continue;
  }
  const content = fs.readFileSync(apiPath, 'utf8');
  const backendInterface = extractBackendInterface(content, entry.backendType);
  const mapper = extractMapper(content, entry.mapperName);
  if (!backendInterface || !mapper) {
    console.warn('SKIP parse failed:', entry.folder);
    continue;
  }
  fs.writeFileSync(apiPath, generateApi(entry, backendInterface, mapper));
  console.log('MIGRATED:', entry.folder);
  count++;
}
console.log(`Done. Migrated ${count} CTM scoring APIs.`);
