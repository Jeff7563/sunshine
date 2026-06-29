/**
 * หน้า "Export Data เพื่อ Check Stock"
 * อิง UI ตาม premiums/return-exchange — List + Entry + StepFormLayout
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { TbDatabaseExport, TbPlus, TbPrinter, TbTrash } from 'react-icons/tb';
import { StepFormLayout, ScrollToTop, LookupModal } from '@/components';
import { StickyFormHeader, LookupColumn } from '@/features/premiums/components';
import { BodyText } from '@/components/data-display/Typography';
import StockCheckExportList from '../components/StockCheckExportList';
import StockCheckExportFormComponent from '../components/StockCheckExportForm';
import {
    INITIAL_STOCK_CHECK_EXPORT_FORM,
    toIsoDate,
    type StockCheckExportRecord,
} from '../stockCheckExportConstants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

export default function PremiumsStockCheckExportPage() {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [records, setRecords] = useState<StockCheckExportRecord[]>([]);
    const [form, setForm] = useState(INITIAL_STOCK_CHECK_EXPORT_FORM);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [progress, setProgress] = useState(0);
    const [isExporting, setIsExporting] = useState(false);

    const [lookup, setLookup] = useState<LookupState>({
        open: false,
        title: '',
        columns: [],
        data: [],
        onSelect: () => {},
    });

    const openLookup = (
        title: string,
        columns: LookupColumn[],
        data: Record<string, unknown>[],
        onSelect: (row: Record<string, unknown>) => void,
    ) => setLookup({ open: true, title, columns, data, onSelect });

    const closeLookup = () => setLookup(prev => ({ ...prev, open: false }));

    const handleNew = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_STOCK_CHECK_EXPORT_FORM,
            exportDate: toIsoDate(),
            exportNo: `EXP-${Date.now().toString().slice(-8)}`,
        });
        setProgress(0);
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEdit = (record: StockCheckExportRecord) => {
        setEditingId(record.id);
        setForm(record);
        setProgress(record.progress);
        setView('entry');
    };

    const handleDelete = () => {
        if (!editingId) {
            void Swal.fire('เลือกรายการ', 'กรุณาเปิดรายการที่ต้องการลบจากประวัติ', 'info');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการลบ?',
            text: 'ต้องการลบรายการ Export นี้ใช่หรือไม่?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบ',
            cancelButtonText: 'ยกเลิก',
        }).then(res => {
            if (res.isConfirmed) {
                setRecords(prev => prev.filter(r => r.id !== editingId));
                setView('list');
                setEditingId(null);
                void Swal.fire('ลบแล้ว', 'ลบรายการเรียบร้อยแล้ว', 'success');
            }
        });
    };

    const handleInquiry = () => {
        openLookup(
            'สอบถามรายการ Export',
            [
                { key: 'code', label: 'เลขที่ Export', width: '30%' },
                { key: 'name', label: 'สาขา', width: '40%' },
                { key: 'location', label: 'วันที่ Export', width: '30%' },
            ],
            records.map(r => ({
                code: r.exportNo,
                name: r.branchName || '-',
                location: r.exportDate,
                _original: r,
            })),
            row => {
                handleEdit(row._original as StockCheckExportRecord);
                closeLookup();
            },
        );
    };

    const handleSave = () => {
        if (!form.branchCode && !form.branchName) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาเลือกสาขา', 'warning');
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            confirmButtonText: 'บันทึก',
            cancelButtonText: 'ยกเลิก',
        }).then(res => {
            if (!res.isConfirmed) return;

            const record: StockCheckExportRecord = {
                ...form,
                id: editingId ?? Date.now(),
                status: progress >= 100 ? 'exported' : 'draft',
                progress,
                recordedAt: new Date().toLocaleString('th-TH'),
            };

            if (editingId) {
                setRecords(prev => prev.map(r => (r.id === editingId ? record : r)));
            } else {
                setRecords(prev => [record, ...prev]);
            }

            void Swal.fire('สำเร็จ', 'บันทึกรายการ Export เรียบร้อยแล้ว', 'success');
            setView('list');
        });
    };

    const handleExportProcess = () => {
        if (!form.branchCode && !form.branchName) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาเลือกสาขาก่อน Export', 'warning');
            return;
        }

        setIsExporting(true);
        setProgress(0);

        const timer = window.setInterval(() => {
            setProgress(prev => {
                if (prev >= 100) {
                    window.clearInterval(timer);
                    setIsExporting(false);
                    void Swal.fire('สำเร็จ', 'Export Process เสร็จสมบูรณ์', 'success');
                    return 100;
                }
                return prev + 20;
            });
        }, 300);
    };

    const lookupColumns = [
        { key: 'code', label: 'รหัส', width: '30%' },
        { key: 'name', label: 'ชื่อ', width: '70%' },
    ];

    const steps = [
        {
            id: 'export',
            title: 'Export Data เช็คสต็อก',
            subtitle: form.exportNo || 'เอกสารใหม่',
            isActive: true,
            onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
        },
    ];

    const tools = (
        <div className="space-y-3">
            <button
                type="button"
                onClick={() => window.print()}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700 leading-none">
                            ใบเช็คสต็อก
                        </BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500 mt-1.5 leading-none">
                            พิมพ์ใบเช็คสต็อก
                        </BodyText>
                    </div>
                </div>
            </button>
            <button
                type="button"
                onClick={handleNew}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPlus size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700 leading-none">
                            เพิ่ม
                        </BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500 mt-1.5 leading-none">
                            สร้าง Export ใหม่
                        </BodyText>
                    </div>
                </div>
            </button>
            <button
                type="button"
                onClick={handleDelete}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-rose-400 hover:bg-rose-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-colors">
                        <TbTrash size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-rose-600 leading-none">
                            ลบ
                        </BodyText>
                    </div>
                </div>
            </button>
        </div>
    );

    return (
        <>
            {view === 'list' ? (
                <StockCheckExportList
                    records={records}
                    search={search}
                    setSearch={setSearch}
                    onNew={handleNew}
                    onEdit={handleEdit}
                    onBack={() => window.history.back()}
                />
            ) : (
                <StepFormLayout
                    header={
                        <StickyFormHeader
                            title="Export Data เพื่อ Check Stock"
                            icon={TbDatabaseExport}
                            onBack={() => setView('list')}
                            onSave={handleSave}
                            onInquiry={handleInquiry}
                            onNew={handleNew}
                            docNo={form.exportNo || '--'}
                            docLabel="เลขที่ Export"
                            leftActions={null}
                        />
                    }
                    steps={steps}
                    tools={tools}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        <div className="p-6">
                            <StockCheckExportFormComponent
                                form={form}
                                setForm={setForm}
                                progress={progress}
                                isExporting={isExporting}
                                onExportProcess={handleExportProcess}
                                onLookupBranch={() =>
                                    openLookup('เลือกสาขา', lookupColumns, [], row => {
                                        const b = row._original as { code: string; name: string };
                                        setForm(f => ({ ...f, branchCode: b.code, branchName: b.name }));
                                        closeLookup();
                                    })
                                }
                                onLookupEmployee={() =>
                                    openLookup('เลือกพนักงาน', lookupColumns, [], row => {
                                        const e = row._original as { code: string; name: string };
                                        setForm(f => ({ ...f, employeeCode: e.code, employeeName: e.name }));
                                        closeLookup();
                                    })
                                }
                                onLookupProductGroup={() =>
                                    openLookup('เลือกกลุ่มสินค้า', lookupColumns, [], row => {
                                        const g = row._original as { name: string };
                                        setForm(f => ({ ...f, productGroup: g.name }));
                                        closeLookup();
                                    })
                                }
                                onLookupBrand={() =>
                                    openLookup('เลือกยี่ห้อ', lookupColumns, [], row => {
                                        const b = row._original as { name: string };
                                        setForm(f => ({ ...f, productBrand: b.name }));
                                        closeLookup();
                                    })
                                }
                                onLookupCodeFrom={() =>
                                    openLookup('จากรหัสสินค้า', lookupColumns, [], row => {
                                        const p = row._original as { code: string };
                                        setForm(f => ({ ...f, codeFrom: p.code }));
                                        closeLookup();
                                    })
                                }
                                onLookupCodeTo={() =>
                                    openLookup('ถึงรหัสสินค้า', lookupColumns, [], row => {
                                        const p = row._original as { code: string };
                                        setForm(f => ({ ...f, codeTo: p.code }));
                                        closeLookup();
                                    })
                                }
                                onLookupExcludeGroup={() =>
                                    openLookup('ยกเว้นกลุ่มสินค้า', lookupColumns, [], row => {
                                        const g = row._original as { name: string };
                                        setForm(f => ({ ...f, excludeProductGroup: g.name }));
                                        closeLookup();
                                    })
                                }
                            />
                        </div>
                    </div>
                </StepFormLayout>
            )}

            <LookupModal
                open={lookup.open}
                title={lookup.title}
                columns={lookup.columns}
                data={lookup.data}
                onSelect={row => {
                    lookup.onSelect(row);
                }}
                onClose={closeLookup}
            />

            <ScrollToTop />
        </>
    );
}
