const fs = require('fs');
const readline = require('readline');
const path = require('path');

const transcriptPath = 'C:\\Users\\Jeffy\\.gemini\\antigravity-cli\\brain\\6f7179de-958f-45b2-b62f-a7ed3b50526b\\.system_generated\\logs\\transcript_full.jsonl';
const fileStream = fs.createReadStream(transcriptPath);
const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

// Files that were skipped in the first pass (partial TargetContent)
const skippedFiles = [
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-valuation\\pages\\PriceEvaluationRequestPage.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\routes\\appRoutes.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-valuation\\pages\\ValuationRequestHistoryPage.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\layout\\SalesLayout.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-valuation\\pages\\PriceEvaluationRecordPage.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\quotation\\pages\\QuotationPage.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-booking\\components\\SalesBooking\\SalesBookingForm.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-booking\\hooks\\useSalesBookingForm.ts',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-installment\\hooks\\useCreditRequestForm.ts',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-installment\\components\\CreditRequest\\CreditRequestForm.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-installment\\components\\CreditApprovalTabs\\constants.ts',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-installment\\hooks\\useInstallmentContractForm.ts',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-incomecontract\\pages\\MonthlyIncomeRecordPage.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-transfer\\pages\\MoveDataRecordPage.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\inquiry\\inquiry-by-conditions\\pages\\InquiryByConditionsPage.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\sales-report\\pages\\SalesReportPage.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\features\\sales\\components\\salepricecalculator.tsx',
    'C:\\Projects\\sunshine\\frontend\\src\\components\\layout\\PageHeader.tsx',
];

const skippedSet = new Set(skippedFiles);

// Collect ALL replacements for skipped files (in order)
let fileReplacements = {};

rl.on('line', (line) => {
    try {
        const parsed = JSON.parse(line);
        if (parsed.tool_calls) {
            for (const call of parsed.tool_calls) {
                const args = call.args || call.arguments || {};
                
                if (call.name === 'replace_file_content' && args.TargetFile && skippedSet.has(args.TargetFile)) {
                    if (!fileReplacements[args.TargetFile]) {
                        fileReplacements[args.TargetFile] = [];
                    }
                    fileReplacements[args.TargetFile].push({
                        target: args.TargetContent,
                        replacement: args.ReplacementContent
                    });
                }
                
                if (call.name === 'multi_replace_file_content' && args.TargetFile && skippedSet.has(args.TargetFile)) {
                    if (!fileReplacements[args.TargetFile]) {
                        fileReplacements[args.TargetFile] = [];
                    }
                    if (args.ReplacementChunks) {
                        for (const chunk of args.ReplacementChunks) {
                            fileReplacements[args.TargetFile].push({
                                target: chunk.TargetContent,
                                replacement: chunk.ReplacementContent
                            });
                        }
                    }
                }
            }
        }
    } catch (e) {}
});

rl.on('close', () => {
    let restoredCount = 0;
    let failedCount = 0;
    
    for (const file of skippedFiles) {
        const replacements = fileReplacements[file];
        if (!replacements || replacements.length === 0) {
            console.log('NO REPLACEMENTS FOUND: ' + file);
            failedCount++;
            continue;
        }
        
        try {
            // Read current HEAD version
            let content = fs.readFileSync(file, 'utf8');
            
            // Undo replacements in REVERSE order
            let allUndone = true;
            for (let i = replacements.length - 1; i >= 0; i--) {
                const r = replacements[i];
                if (content.includes(r.replacement)) {
                    content = content.replace(r.replacement, r.target);
                } else {
                    // Replacement content not found - might already be undone or different
                    console.log('  WARNING: Could not undo replacement #' + (i+1) + ' in ' + path.basename(file));
                    allUndone = false;
                }
            }
            
            fs.writeFileSync(file, content, 'utf8');
            const status = allUndone ? 'RESTORED' : 'PARTIALLY RESTORED';
            console.log(status + ': ' + file);
            restoredCount++;
        } catch (err) {
            console.error('FAILED: ' + file + ' - ' + err.message);
            failedCount++;
        }
    }
    
    console.log('');
    console.log('=== SUMMARY (Pass 2) ===');
    console.log('Restored: ' + restoredCount);
    console.log('Failed: ' + failedCount);
});
