import React, { useState } from 'react';
import { useIncomeContract } from '../hooks/useIncomeContract';
import { IncomeContractForm } from '../components/IncomeContract/IncomeContractForm';
import { TbReceipt, TbCoins, TbReportMoney, TbPlus, TbX } from 'react-icons/tb';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { Alert } from '@/utils/sweetalert';
import { BranchPickerModal, MonthYearPicker } from '../components/IncomeContract/IncomeLookupModals';
import { LookupModal } from '@/components';
import { MOCK_CONTRACTS } from '../components/IncomeContract/IncomeContractConstants';

const MonthlyIncomeRecordPage = () => {
    const hookData = useIncomeContract();
    const { 
        isTransactionActive, setIsTransactionActive, form, handleNew, handleSave, handleInquiry,
        branchPickerOpen, setBranchPickerOpen, contractPickerOpen, setContractPickerOpen,
        inquiryOpen, setInquiryOpen, filteredInquiryData, handleSelectContract
    } = hookData;

    const [activeTab, setActiveTab] = useState<'cost' | 'revenue'>('cost');

    const { handleGoBack } = useLeaveConfirmation({
        shouldConfirm: isTransactionActive || Boolean(form.contractNo),
        onConfirmLeave: () => {
            setIsTransactionActive(false);
            hookData.handleReset();
        },
        backUrl: '/sales/mrr/dashboard'
    });

    const tabs = [
        { id: 'cost', label: 'ข้อมูลต้นทุน', icon: TbReportMoney },
        { id: 'revenue', label: 'ข้อมูลรายได้', icon: TbCoins }
    ];

    const stepItems = tabs.map(t => ({
        id: t.id,
        title: t.label,
        subtitle: '',
        isActive: activeTab === t.id,
        onClick: () => setActiveTab(t.id as any)
    }));

    const CurrentIcon = tabs.find(t => t.id === activeTab)?.icon || TbReceipt;

    return (
        <StepFormLayout
            header={
                <StickyFormHeader
                    title="บันทึกสรุปรายได้ประจำเดือนรายสัญญา"
                    icon={TbReceipt}
                    onBack={handleGoBack}
                    onSave={handleSave}
                    onNew={handleNew}
                    onInquiry={handleInquiry}
                    isNew={!form.contractNo}
                    newLabel={(isTransactionActive || form.contractNo) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
                    newIcon={(isTransactionActive || form.contractNo) ? TbX : TbPlus}
                    saveLabel="บันทึกข้อมูล"
                    recorderName={'-'}
                    recordDate={form.month && form.year ? `${form.month}/${form.year}` : '-'}
                    docNo={form.contractNo || '--'}
                    docLabel="Contract No."
                    leftActions={null}
                />
            }
            steps={stepItems}
            tools={null}
        >
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
                {(!isTransactionActive && !form.contractNo) && (
                    <div 
                        className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
                        onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มทำรายการ')}
                    />
                )}
                
                <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-zinc-800">
                        <CurrentIcon className="text-primary-500 w-6 h-6" /> 
                        <h2 className="text-lg font-bold">{tabs.find(t => t.id === activeTab)?.label}</h2>
                    </div>
                </div>

                <div className="p-6">
                    <IncomeContractForm {...hookData} activeTab={activeTab} setActiveTab={setActiveTab} />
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
                data={MOCK_CONTRACTS}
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