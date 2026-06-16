const fs = require('fs');
const readline = require('readline');
const fileStream = fs.createReadStream('C:\\Users\\Jeffy\\.gemini\\antigravity-cli\\brain\\6f7179de-958f-45b2-b62f-a7ed3b50526b\\.system_generated\\logs\\transcript_full.jsonl');
const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

let files = {};

rl.on('line', (line) => {
    try {
        const parsed = JSON.parse(line);
        if (parsed.tool_calls) {
            for (const call of parsed.tool_calls) {
                const args = call.args || call.arguments || {};
                if (call.name && call.name.includes('replace_file_content') && args.TargetFile && args.TargetContent) {
                    if (!files[args.TargetFile]) {
                        files[args.TargetFile] = args.TargetContent;
                    }
                }
            }
        }
    } catch (e) {}
});

rl.on('close', () => {
    let restoredCount = 0;
    let skippedCount = 0;
    for (const file in files) {
        const content = files[file];
        const trimmed = content.trim();
        const looksComplete = trimmed.startsWith('import ') || trimmed.startsWith('export ') || 
                              trimmed.startsWith('const ') || trimmed.startsWith('import{') ||
                              trimmed.startsWith('// ') || trimmed.startsWith('import React') ||
                              trimmed.startsWith('import {') || trimmed.startsWith('"use ');
        const lineCount = content.split('\n').length;
        
        if (!looksComplete || lineCount < 15) {
            console.log('SKIPPED (partial, ' + lineCount + ' lines): ' + file);
            skippedCount++;
            continue;
        }
        
        try {
            fs.writeFileSync(file, content, 'utf8');
            restoredCount++;
            console.log('RESTORED (' + lineCount + ' lines): ' + file);
        } catch (err) {
            console.error('FAILED: ' + file + ' - ' + err.message);
        }
    }
    console.log('');
    console.log('=== SUMMARY ===');
    console.log('Restored: ' + restoredCount + ' files');
    console.log('Skipped (partial): ' + skippedCount + ' files');
});
