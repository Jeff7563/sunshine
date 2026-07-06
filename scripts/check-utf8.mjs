/**
 * UTF-8 guard for frontend source files.
 *
 * Detects:
 * - UTF-8 BOM (discouraged in .ts/.tsx)
 * - Thai mojibake from UTF-8 misread as Latin-1 (common pattern: "เธฅเธณ...")
 * - Latin-1 mojibake markers (à¸, Ã, â€)
 *
 * Usage:
 *   node scripts/check-utf8.mjs
 *   node scripts/check-utf8.mjs --fix-bom
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'frontend', 'src');
const FIX_BOM = process.argv.includes('--fix-bom');

const EXT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs']);

/** UTF-8 saved after Latin-1 misread of Thai text */
const THAI_MOJIBAKE_RE = /เธ(?:ฅ|ณ|ด|ต|น|บ|ป|ม|ย|ร|ล|ว|ส|อ|เ|แ|โ|ใ|ไ|[\u0080-\u00BF])/;
const LATIN_MOJIBAKE_RE = /(?:à¸|Ã.|â€|ï¿½)/;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules') continue;
      walk(full, out);
      continue;
    }
    const ext = path.extname(entry.name);
    if (EXT.has(ext)) out.push(full);
  }
  return out;
}

function checkFile(filePath) {
  const rel = path.relative(ROOT, filePath).replace(/\\/g, '/');
  const bytes = fs.readFileSync(filePath);
  const issues = [];

  const hasBom =
    bytes.length >= 3 &&
    bytes[0] === 0xef &&
    bytes[1] === 0xbb &&
    bytes[2] === 0xbf;

  if (hasBom) {
    if (FIX_BOM) {
      fs.writeFileSync(filePath, bytes.subarray(3));
      issues.push({ type: 'bom-fixed', rel });
    } else {
      issues.push({ type: 'bom', rel });
    }
  }

  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(
      hasBom && !FIX_BOM ? bytes.subarray(3) : bytes,
    );
  } catch {
    issues.push({ type: 'invalid-utf8', rel });
    return issues;
  }

  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (THAI_MOJIBAKE_RE.test(line)) {
      issues.push({
        type: 'thai-mojibake',
        rel,
        line: i + 1,
        sample: line.trim().slice(0, 80),
      });
    } else if (LATIN_MOJIBAKE_RE.test(line)) {
      issues.push({
        type: 'latin-mojibake',
        rel,
        line: i + 1,
        sample: line.trim().slice(0, 80),
      });
    }
  }

  return issues;
}

const files = walk(SRC);
const allIssues = files.flatMap(checkFile);

const bom = allIssues.filter((i) => i.type === 'bom' || i.type === 'bom-fixed');
const mojibake = allIssues.filter((i) => i.type.includes('mojibake'));
const invalid = allIssues.filter((i) => i.type === 'invalid-utf8');

if (FIX_BOM && bom.length) {
  console.log(`Stripped UTF-8 BOM from ${bom.length} file(s).`);
}

if (mojibake.length || invalid.length || (!FIX_BOM && bom.length)) {
  if (!FIX_BOM && bom.length) {
    console.error(`UTF-8 BOM found in ${bom.length} file(s) (run with --fix-bom):`);
    for (const item of bom) console.error(`  ${item.rel}`);
  }
  if (invalid.length) {
    console.error(`Invalid UTF-8 in ${invalid.length} file(s):`);
    for (const item of invalid) console.error(`  ${item.rel}`);
  }
  if (mojibake.length) {
    console.error(`Possible mojibake in ${mojibake.length} place(s):`);
    for (const item of mojibake) {
      console.error(`  ${item.rel}:${item.line}  ${item.sample}`);
    }
  }
  process.exit(1);
}

console.log(`UTF-8 check passed (${files.length} files under frontend/src).`);
