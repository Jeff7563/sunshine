/**
 * Migrate CTM/PD entity hook.ts files to createCrudEntityHookWithAliases.
 * Run: node frontend/scripts/migrate-crud-hooks.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const regionApiRoot = path.join(__dirname, '../src/regionAPI');

const SKIP_HOOKS = new Set([
  'ctm/ctm_customers/hook.ts',
  'pd/pd_master_accessory/hook.ts',
  'pd/pd_master_spare_part/hook.ts',
  'pd/pd_master_vehicle/hook.ts',
  'pd/pd_product_model/hook.ts',
  'pd/pd_product_submodel/hook.ts',
  'pd/pd_product_price/hook.ts',
  'pd/pd_product_type_vehicle/hook.ts',
  'pd/pd_product_unit_item/hook.ts',
  'pd/pd_product_vehicle_source/hook.ts',
]);

function parseHook(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  if (content.includes('createCrudEntityHook')) return null;

  const apiImport = content.match(/import\s+\{\s*(\w+)\s*\}\s+from\s+'\.\/api'/);
  const hookExport = content.match(/export const (use\w+)\s*=/);
  const formType = content.match(/import type\s+\{[^}]*?(\w+UpsertPayload)/s)?.[1];
  const recordType = content.match(/import type\s+\{[^}]*?(\w+Record)/s)?.[1];
  const errorMatch = content.match(/setError\('([^']+)'\)/);

  const listCall = content.match(/await \w+API\.(list\w+)\(/);
  const createCall = content.match(/await \w+API\.(create\w+)\(/);
  const updateCall = content.match(/await \w+API\.(update\w+)\(/);
  const deleteCall = content.match(/await \w+API\.(delete\w+)\(/);

  const createAlias = content.match(/const (create\w+|createItem)\s*=/);
  const updateAlias = content.match(/const (update\w+|updateItem)\s*=/);
  const deleteAlias = content.match(/const (delete\w+|deleteItem)\s*=/);

  if (!apiImport || !hookExport || !formType || !recordType || !listCall) return null;

  return {
    apiName: apiImport[1],
    hookName: hookExport[1],
    formType,
    recordType,
    errorMessage: errorMatch?.[1] ?? 'ไม่สามารถดึงข้อมูลได้',
    methods: {
      getAll: listCall[1],
      create: createCall?.[1],
      update: updateCall?.[1],
      delete: deleteCall?.[1],
    },
    aliases: {
      create: createAlias?.[1] ?? 'create',
      update: updateAlias?.[1] ?? 'update',
      delete: deleteAlias?.[1] ?? 'delete',
    },
  };
}

function generateHook(parsed) {
  const { apiName, hookName, formType, recordType, errorMessage, methods, aliases } = parsed;
  if (!methods.create || !methods.update || !methods.delete) return null;

  return `import { adaptCrudApi, createCrudEntityHookWithAliases } from '@/regionAPI/hooks';
import { ${apiName} } from './api';
import type { ${recordType}, ${formType} } from './types';

const crudApi = adaptCrudApi<${formType}, ${recordType}>(${apiName}, {
  getAll: '${methods.getAll}',
  create: '${methods.create}',
  update: '${methods.update}',
  delete: '${methods.delete}',
});

export const ${hookName} = createCrudEntityHookWithAliases<${formType}, ${recordType}>(
  crudApi,
  '${errorMessage}',
  {
    create: '${aliases.create}',
    update: '${aliases.update}',
    delete: '${aliases.delete}',
  },
);
`;
}

function walkHooks(domain) {
  const domainDir = path.join(regionApiRoot, domain);
  let count = 0;
  for (const entry of fs.readdirSync(domainDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const rel = `${domain}/${entry.name}/hook.ts`;
    if (SKIP_HOOKS.has(rel)) continue;
    const hookPath = path.join(domainDir, entry.name, 'hook.ts');
    if (!fs.existsSync(hookPath)) continue;

    const parsed = parseHook(hookPath);
    if (!parsed) {
      console.warn('SKIP (parse failed):', rel);
      continue;
    }
    const generated = generateHook(parsed);
    if (!generated) {
      console.warn('SKIP (generate failed):', rel);
      continue;
    }
    fs.writeFileSync(hookPath, generated);
    console.log('MIGRATED:', rel);
    count++;
  }
  return count;
}

const ctm = walkHooks('ctm');
const pd = walkHooks('pd');
console.log(`Done. Migrated ${ctm + pd} hooks (ctm: ${ctm}, pd: ${pd}).`);
