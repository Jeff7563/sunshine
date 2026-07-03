import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const regionApiRoot = path.join(__dirname, '../frontend/src/regionAPI');

function findHookFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findHookFiles(fullPath));
      continue;
    }
    if (entry.name === 'hook.ts') {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (
        content.includes('createCrudEntityHookWithAliases') ||
        content.includes('createCrudEntityHook')
      ) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

function extractQuotedPairs(block) {
  const pairs = {};
  for (const match of block.matchAll(/(\w+):\s*'([^']+)'/g)) {
    pairs[match[1]] = match[2];
  }
  return pairs;
}

function parseHookFile(content) {
  const apiImport = content.match(/import\s+\{\s*(\w+)\s*\}\s+from\s+'\.\/api'/);
  const typesImport = content.match(
    /import\s+type\s+\{\s*([^}]+)\s*\}\s+from\s+'(\.\/api|\.\/types)'/,
  );
  const hookExport = content.match(/export const (\w+)\s*=\s*createCrudEntityHook\s*</);
  const aliasExport = content.match(
    /export const (\w+)\s*=\s*createCrudEntityHookWithAliases(?:<[\s\S]*?>)?\s*\(/,
  );
  const reExport = content.match(/export\s+\{\s*(\w+)\s+as\s+(\w+)\s*\}/);

  if (aliasExport) {
    const apiMethodsBlock = content.match(/adaptCrudApi[\s\S]*?\(\s*[^,]+,\s*\{([\s\S]*?)\}\s*\)/);
    const aliasBlock = content.match(
      /createCrudEntityHookWithAliases[\s\S]*?\(\s*[^,]+,\s*'([^']+)',\s*\{([\s\S]*?)\}\s*(?:as const)?\s*,?\s*\)/,
    );
    if (!apiImport || !typesImport || !apiMethodsBlock || !aliasBlock) {
      throw new Error(`Failed to parse alias hook (${aliasExport[1]})`);
    }

    const typeNames = typesImport[1].split(',').map((t) => t.trim());
    const recordType = typeNames.find((t) => t.includes('Record')) ?? typeNames[0];
    const payloadType = typeNames.find((t) => t.includes('Payload') || t.includes('FormData')) ?? typeNames[1] ?? typeNames[0];
    const typesFrom = typesImport[2];

    return {
      kind: 'aliases',
      apiVar: apiImport[1],
      recordType,
      payloadType,
      typesFrom,
      hookName: aliasExport[1],
      apiMethods: extractQuotedPairs(apiMethodsBlock[1]),
      hookMethods: extractQuotedPairs(aliasBlock[2]),
      fetchError: aliasBlock[1],
      reExport,
    };
  }

  if (hookExport) {
    const errorMatch = content.match(/createCrudEntityHook[\s\S]*?\([^,]+,\s*'([^']+)'\s*,?\s*\)/);
    const genericMatch = content.match(/createCrudEntityHook<([\s\S]*?)>/);
    if (!apiImport || !errorMatch || !genericMatch) {
      throw new Error(`Failed to parse simple hook: ${hookExport[1]}`);
    }

    const [payloadType, recordType] = genericMatch[1].split(',').map((t) => t.trim());
    const typesFrom = typesImport?.[2] ?? './api';

    return {
      kind: 'simple',
      apiVar: apiImport[1],
      recordType,
      payloadType,
      typesFrom: typesImport ? typesImport[2] : './api',
      hookName: hookExport[1],
      fetchError: errorMatch[1],
      reExport,
    };
  }

  throw new Error('Unknown hook pattern');
}

function buildManualHook(parsed) {
  const {
    apiVar,
    recordType,
    payloadType,
    typesFrom,
    hookName,
    fetchError,
    reExport,
  } = parsed;

  const listMethod = parsed.kind === 'aliases' ? parsed.apiMethods.getAll : 'getAll';
  const createApiMethod = parsed.kind === 'aliases' ? parsed.apiMethods.create : 'create';
  const updateApiMethod = parsed.kind === 'aliases' ? parsed.apiMethods.update : 'update';
  const deleteApiMethod = parsed.kind === 'aliases' ? parsed.apiMethods.delete : 'delete';

  const createHookMethod = parsed.kind === 'aliases' ? parsed.hookMethods.create : 'createItem';
  const updateHookMethod = parsed.kind === 'aliases' ? parsed.hookMethods.update : 'updateItem';
  const deleteHookMethod = parsed.kind === 'aliases' ? parsed.hookMethods.delete : 'deleteItem';

  const entityLabel = createHookMethod.replace(/^create/, '').toLowerCase() || 'item';

  const lines = [
    "import { useEffect, useState } from 'react';",
    `import { ${apiVar} } from './api';`,
    `import type { ${recordType}, ${payloadType} } from '${typesFrom}';`,
    '',
    `export const ${hookName} = () => {`,
    `  const [data, setData] = useState<${recordType}[]>([]);`,
    '  const [loading, setLoading] = useState(false);',
    '  const [error, setError] = useState<string | null>(null);',
    '',
    '  const fetchItems = async () => {',
    '    setLoading(true);',
    '    setError(null);',
    '    try {',
    `      const result = await ${apiVar}.${listMethod}();`,
    '      setData(result);',
    '      return result;',
    '    } catch (err) {',
    "      console.error('Error fetching data:', err);",
    `      setError('${fetchError}');`,
    '      return [];',
    '    } finally {',
    '      setLoading(false);',
    '    }',
    '  };',
    '',
    `  const ${createHookMethod} = async (payload: ${payloadType}) => {`,
    '    setError(null);',
    '    try {',
    `      const result = await ${apiVar}.${createApiMethod}(payload);`,
    '      await fetchItems();',
    '      return result;',
    '    } catch (err) {',
    `      console.error('Error creating ${entityLabel}:', err);`,
    "      setError('ไม่สามารถเพิ่มข้อมูลได้');",
    '      throw err;',
    '    }',
    '  };',
    '',
    `  const ${updateHookMethod} = async (id: number, payload: ${payloadType}) => {`,
    '    setError(null);',
    '    try {',
    `      await ${apiVar}.${updateApiMethod}(id, payload);`,
    '      await fetchItems();',
    '    } catch (err) {',
    `      console.error('Error updating ${entityLabel}:', err);`,
    "      setError('ไม่สามารถแก้ไขข้อมูลได้');",
    '      throw err;',
    '    }',
    '  };',
    '',
    `  const ${deleteHookMethod} = async (id: number) => {`,
    '    setError(null);',
    '    try {',
    `      await ${apiVar}.${deleteApiMethod}(id);`,
    '      await fetchItems();',
    '    } catch (err) {',
    `      console.error('Error deleting ${entityLabel}:', err);`,
    "      setError('ไม่สามารถลบข้อมูลได้');",
    '      throw err;',
    '    }',
    '  };',
    '',
    '  useEffect(() => {',
    '    void fetchItems();',
    '  }, []);',
    '',
    '  return {',
    '    data,',
    '    loading,',
    '    error,',
    '    refetch: fetchItems,',
    `    ${createHookMethod},`,
    `    ${updateHookMethod},`,
    `    ${deleteHookMethod},`,
    '  };',
    '};',
  ];

  if (reExport) {
    lines.push('', `export { ${reExport[1]} as ${reExport[2]} };`);
  }

  return `${lines.join('\n')}\n`;
}

const hookFiles = findHookFiles(regionApiRoot);
let migrated = 0;

for (const filePath of hookFiles) {
  const content = fs.readFileSync(filePath, 'utf8');
  try {
    const parsed = parseHookFile(content);
    const next = buildManualHook(parsed);
    fs.writeFileSync(filePath, next, 'utf8');
    migrated += 1;
    console.log(`Migrated: ${path.relative(regionApiRoot, filePath)}`);
  } catch (error) {
    console.error(`Failed: ${path.relative(regionApiRoot, filePath)} — ${error.message}`);
    process.exitCode = 1;
  }
}

console.log(`\nDone. Migrated ${migrated} hook files.`);
