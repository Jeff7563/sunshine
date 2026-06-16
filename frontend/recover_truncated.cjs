const fs = require('fs');
const { execSync } = require('child_process');

// Files that were "PARTIALLY RESTORED" in pass 2 - these may be truncated
const suspectFiles = [
    'frontend/src/features/sales/sales-valuation/pages/PriceEvaluationRequestPage.tsx',
    'frontend/src/features/sales/sales-valuation/pages/ValuationRequestHistoryPage.tsx',
    'frontend/src/features/sales/layout/SalesLayout.tsx',
    'frontend/src/features/sales/sales-valuation/pages/PriceEvaluationRecordPage.tsx',
    'frontend/src/features/sales/quotation/pages/QuotationPage.tsx',
    'frontend/src/features/sales/sales-booking/components/SalesBooking/SalesBookingForm.tsx',
    'frontend/src/features/sales/sales-booking/hooks/useSalesBookingForm.ts',
    'frontend/src/features/sales/sales-installment/hooks/useCreditRequestForm.ts',
    'frontend/src/features/sales/sales-installment/components/CreditRequest/CreditRequestForm.tsx',
    'frontend/src/features/sales/sales-installment/components/CreditApprovalTabs/constants.ts',
    'frontend/src/features/sales/sales-installment/hooks/useInstallmentContractForm.ts',
    'frontend/src/features/sales/sales-incomecontract/pages/MonthlyIncomeRecordPage.tsx',
    'frontend/src/features/sales/sales-incomecontract/components/IncomeContract/IncomeContractForm.tsx',
    'frontend/src/features/sales/sales-incomecontract/hooks/useIncomeContract.ts',
    'frontend/src/features/sales/sales-transfer/pages/MoveDataRecordPage.tsx',
    'frontend/src/features/inquiry/inquiry-by-conditions/pages/InquiryByConditionsPage.tsx',
    'frontend/src/features/sales/sales-report/pages/SalesReportPage.tsx',
    'frontend/src/features/sales/components/salepricecalculator.tsx',
    'frontend/src/components/layout/PageHeader.tsx',
    'frontend/src/features/sales/sales-deposit-receipt/components/DepositReceiptForm.tsx',
    'frontend/src/features/sales/sales-finance/hooks/useSalesFinanceForm.ts',
    'frontend/src/features/sales/sales-agent/hooks/useSalesAgent.ts',
    'frontend/src/features/sales/sales-valuation/hooks/useValuationRequestForm.ts',
    'frontend/src/features/sales/sales-booking-refund/components/BookingRefundForm.tsx',
    'frontend/src/features/sales/sales-installment/components/SalesEditInstallmentPage.tsx',
    'frontend/src/features/sales/sales-installment/components/SalesInstallmentContract/InstallmentContractForm.tsx',
    'frontend/src/features/sales/sales-installment/pages/SalesHirePurchaseRequestPage.tsx',
    'frontend/src/features/sales/sales-installment/pages/SalesInstallmentCreditRequestPage.tsx',
    'frontend/src/features/sales/sales-order/components/SalesOrderForm.tsx',
];

let restoredCount = 0;

for (const file of suspectFiles) {
    try {
        // Get line count of current file
        const currentContent = fs.readFileSync(file, 'utf8');
        const currentLines = currentContent.split('\n').length;
        
        // Get line count from HEAD~1
        let prevContent;
        try {
            prevContent = execSync('git show HEAD~1:' + file, { encoding: 'utf8', cwd: 'C:\\Projects\\sunshine' });
        } catch (e) {
            console.log('SKIP (not in HEAD~1): ' + file);
            continue;
        }
        const prevLines = prevContent.split('\n').length;
        
        // If current file is significantly shorter, it's truncated - restore it
        if (currentLines < prevLines * 0.8) {
            execSync('git checkout HEAD~1 -- ' + file, { cwd: 'C:\\Projects\\sunshine' });
            console.log('RESTORED (' + currentLines + ' -> ' + prevLines + ' lines): ' + file);
            restoredCount++;
        } else {
            console.log('OK (' + currentLines + ' vs ' + prevLines + ' lines): ' + file);
        }
    } catch (err) {
        console.error('ERROR: ' + file + ' - ' + err.message);
    }
}

console.log('\nRestored ' + restoredCount + ' truncated files from HEAD~1');
