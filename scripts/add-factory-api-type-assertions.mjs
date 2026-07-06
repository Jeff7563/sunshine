import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const regionApiRoot = path.join(__dirname, '../frontend/src/regionAPI');

function extractMethodMap(block, keys) {
  const map = {};
  for (const key of keys) {
    const match = block.match(new RegExp(`${key}:\\s*'([^']+)'`));
    if (match) map[key] = match[1];
  }
  return map;
}

function patchPdApi(content, filePath) {
  const typeMatch = content.match(
    /createPdLookupCrudApi<([^,]+),\s*([^>]+)>\([\s\S]*?\{([\s\S]*?)\}\s*as const,\s*\);/,
  );
  if (!typeMatch) return null;

  const recordType = typeMatch[1].trim();
  const formType = typeMatch[2].trim();
  const methods = extractMethodMap(typeMatch[3], ['list', 'create', 'update', 'delete']);

  const assertion = `) as {
  ${methods.list}: () => Promise<${recordType}[]>;
  ${methods.create}: (payload: ${formType}) => Promise<${recordType}>;
  ${methods.update}: (id: number, payload: ${formType}) => Promise<${recordType}>;
  ${methods.delete}: (id: number) => Promise<void>;
};`;

  return content.replace(/\)\s*;/, assertion);
}

function patchCtmApi(content) {
  const typeMatch = content.match(
    /createCtmCrudApi<[\s\S]*?>\([\s\S]*?\{([\s\S]*?)\}\s*as const,\s*toCtm\w+Record,\s*\);/,
  );
  if (!typeMatch) return null;

  const recordMatch = content.match(/createCtmCrudApi<[^,]+,\s*([^,]+),/);
  const formMatch = content.match(/createCtmCrudApi<[^,]+,\s*[^,]+,\s*([^>]+)>/);
  if (!recordMatch || !formMatch) return null;

  const recordType = recordMatch[1].trim();
  const formType = formMatch[1].trim();
  const methods = extractMethodMap(typeMatch[1], ['getAll', 'create', 'update', 'delete']);

  const assertion = `) as {
  ${methods.getAll}: () => Promise<${recordType}[]>;
  ${methods.create}: (payload: ${formType}) => Promise<${recordType}>;
  ${methods.update}: (id: number, payload: ${formType}) => Promise<${recordType}>;
  ${methods.delete}: (id: number) => Promise<void>;
};`;

  return content.replace(/\)\s*;/, assertion);
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }
    if (entry.name !== 'api.ts') continue;

    const content = fs.readFileSync(fullPath, 'utf8');
    if (!content.includes('createPdLookupCrudApi') && !content.includes('createCtmCrudApi')) continue;
    if (content.includes(') as {')) continue;

    const next = content.includes('createPdLookupCrudApi')
      ? patchPdApi(content, fullPath)
      : patchCtmApi(content);

    if (!next || next === content) {
      console.error('Failed to patch', fullPath);
      continue;
    }

    fs.writeFileSync(fullPath, next, 'utf8');
    console.log('Patched', path.relative(regionApiRoot, fullPath));
  }
}

walk(regionApiRoot);
