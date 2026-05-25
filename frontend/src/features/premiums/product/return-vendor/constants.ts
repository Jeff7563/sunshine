export const INITIAL_FORM = {
    docNo: '01R2-150300002',
    branch: '01',
    employee: '',
    supplierCode: '',
    supplierName: '',
    returnDate: new Date().toISOString().split('T')[0] ?? '',
    invoiceNo: '',
    invoiceRef: '',
    invoiceDate: '',
    poCode: '',
    creditNoteNo: '',
    debitNoteNo: '',
    debitNoteDate: '',
    vatRate: 7,
    dueDate: '',
    vatType: 'exclude' as 'include' | 'exclude',
    remark: '',
};

export const INQUIRY_RECORDS_UI_ONLY = [
    {
        id: 1,
        docNo: '01R2-150300002',
        date: '2024-04-15',
        vendor: 'บริษัท ไทยฮอนด้า จำกัด',
        total: 12500,
        status: 'เรียบร้อย',
        branch: '01',
        employee: 'SP137',
        supplierCode: 'V001',
        supplierName: 'บริษัท ไทยฮอนด้า จำกัด',
    },
    {
        id: 2,
        docNo: '01R2-150300001',
        date: '2024-04-10',
        vendor: 'หจก. เอส.พี. อะไหล่ยนต์',
        total: 8400,
        status: 'เรียบร้อย',
        branch: '02',
        employee: 'SP138',
        supplierCode: 'V002',
        supplierName: 'หจก. เอส.พี. อะไหล่ยนต์',
    },
];

export const DEMO_ITEMS = [
    { id: 1, code: 'H1100-K2J-T10', name: 'น้ำมันเครื่องฮอนด้า 0.8L', qty: 10, unit: 'ขวด', price: 120, discount: 0, total: 1200 },
    { id: 2, code: 'H2211-M99-P00', name: 'ไส้กรองอากาศ WAVE 110i', qty: 5, unit: 'ชิ้น', price: 85, discount: 5, total: 420 },
    { id: 3, code: 'H3301-GEY-001', name: 'โซ่ราวลิ้น 90L', qty: 2, unit: 'เส้น', price: 150, discount: 0, total: 300 },
];
