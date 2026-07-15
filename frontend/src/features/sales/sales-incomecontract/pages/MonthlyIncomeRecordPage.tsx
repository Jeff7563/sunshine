import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useIncomeContract } from '@/regionAPI/sl/sl_sales_income_contract/hooks/useIncomeContract';
import { IncomeContractForm } from '../components/IncomeContract/IncomeContractForm';
import { TbReceipt, TbPrinter } from 'react-icons/tb';
import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader, SALES_TOOLS_CATALOG } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { Alert } from '@/utils/alerts/sweetalert';
import { BranchPickerModal } from '../components/IncomeContract/IncomeLookupModals';
import { LookupModal } from '@/components';
import { contracts } from '../components/IncomeContract/IncomeContractConstants';
import { BodyText } from '@/components/data-display/Typography';

const MonthlyIncomeRecordPage = () => {
    const hookData = useIncomeContract();
    const [searchParams] = useSearchParams();
    const {
        isTransactionActive, setIsTransactionActive, form, handleNew, handleSave, handleInquiry,
        branchPickerOpen, setBranchPickerOpen, contractPickerOpen, setContractPickerOpen,
        inquiryOpen, setInquiryOpen, filteredInquiryData, handleSelectContract, setPrintModalOpen,
        saveDraft, loadDraft,
    } = hookData;

    useEffect(() => {
        const draftId = searchParams.get('draftId');
        if (draftId) {
            loadDraft(draftId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const { handleGoBack } = useLeaveConfirmation({
        shouldConfirm: isTransactionActive || Boolean(form.contractNo),
        onConfirmLeave: () => {
            setIsTransactionActive(false);
            hookData.handleReset();
        },
        backUrl: '/sales/mrr/dashboard'
    });

    const onStartNew = () => {
        if (isTransactionActive || form.contractNo) {
            Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
                if (result.isConfirmed) {
                    hookData.handleReset();
                    setIsTransactionActive(false);
                }
            });
            return;
        }

        handleNew();
        setIsTransactionActive(true);
    };

    const stepItems = [
        {
            id: 'info',
            title: 'ข้อมูลสรุปรายได้',
            subtitle: 'บันทึกรายละเอียดสัญญา',
            isActive: true,
            onClick: () => {}
        }
    ];

    return (
        <StepFormLayout
            header={
                <SalesStickyFormHeader
                    title="บันทึกสรุปรายได้ประจำเดือนรายสัญญา"
                    icon={TbReceipt}
                    onBack={handleGoBack}
                    onInquiry={handleInquiry}
                    onCancel={handleGoBack}
                    onNew={onStartNew}
                    newLabel="เพิ่มรายการใหม่"
                    notifySave={{
                        triggerId: 'btn-monthly-income-save',
                        editingId: form.contractNo ? 1 : null,
                        onCancel: handleGoBack,
                        onSubmit: handleSave,
                        onDraft: saveDraft,
                        formData: form,
                    }}
                    isNew={!form.contractNo}
                    saveLabel="บันทึกข้อมูล"
                    recorderName={'-'}
                    recordDate={form.month && form.year ? `${form.month}/${form.year}` : '-'}
                    docNo={form.contractNo || '--'}
                    docLabel="Contract No."
                    leftActions={null}
                    toolsScope="sales-monthly-income"
                    toolsFullCatalog={SALES_TOOLS_CATALOG}
                    toolsCatalog={[
                        {
                            id: 'print-card',
                            label: 'พิมพ์การ์ด',
                            icon: TbPrinter,
                            onClick: () => setPrintModalOpen(true),
                        },
                    ]}
                />
            }
        >
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
                
                <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                        <LineTabs
                            tabs={stepItems.map(s => ({
                                id: s.id,
                                label: s.title,
                            }))}
                            activeTab="info"
                            onChange={() => {}}
                            className="!z-10 !static !border-none !px-0 !pt-0"
                        />
                    </div>
                    <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
                        <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic whitespace-nowrap">
                            {form.contractNo ? `View Mode / ${form.contractNo}` : 'รายการใหม่'}
                        </BodyText>
                    </div>
                </div>

                <div className="p-6">
                    <IncomeContractForm {...hookData} />
                </div>
            </div>

            <BranchPickerModal
                open={branchPickerOpen}
                onClose={() => setBranchPickerOpen(false)}
                onSelect={(b) => {
                    hookData.handleChange('branch', b);
                    setBranchPickerOpen(false);
                }}
            />
            <LookupModal
                open={contractPickerOpen}
                onClose={() => setContractPickerOpen(false)}
                title="เลือกประเภทสัญญา"
                columns={[
                    { key: 'contractNo', label: 'เลขที่สัญญา', width: '30%' },
                    { key: 'chassisNo', label: 'เลขตัวถัง', width: '30%' },
                    { key: 'customerName', label: 'ชื่อลูกค้า' },
                ]}
                data={contracts}
                onSelect={(row) => handleSelectContract(row)}
            />
            <LookupModal
                open={inquiryOpen}
                onClose={() => setInquiryOpen(false)}
                title="รายการสอบถามสัญญา"
                columns={[
                    { key: 'contractNo', label: 'เลขที่สัญญา' },
                    { key: 'chassisNo', label: 'เลขตัวถัง' },
                    { key: 'customerName', label: 'ชื่อลูกค้า' },
                    { key: 'branch', label: 'สาขา' },
                    { key: 'status', label: 'สถานะ' },
                ]}
                data={filteredInquiryData}
                onSelect={(row) => {
                    handleSelectContract(row);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
            />
        </StepFormLayout>
    );
};

export default MonthlyIncomeRecordPage;
