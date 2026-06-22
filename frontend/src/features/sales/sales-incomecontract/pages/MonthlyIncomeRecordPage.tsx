import React, { useState } from 'react';
import { useIncomeContract } from '../hooks/useIncomeContract';
import { IncomeContractForm } from '../components/IncomeContract/IncomeContractForm';
import { TbReceipt, TbPlus, TbX } from 'react-icons/tb';
import { StickyFormHeader, StepFormLayout, PageTitle } from '@/components';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { Alert } from '@/utils/sweetalert';
import { BranchPickerModal } from '../components/IncomeContract/IncomeLookupModals';
import { LookupModal } from '@/components';
import { MOCK_CONTRACTS } from '../components/IncomeContract/IncomeContractConstants';
import { BodyText } from '@/components/data-display/Typography';

const MonthlyIncomeRecordPage = () => {
    const hookData = useIncomeContract();
    const { 
        isTransactionActive, setIsTransactionActive, form, handleNew, handleSave, handleInquiry,
        branchPickerOpen, setBranchPickerOpen, contractPickerOpen, setContractPickerOpen,
        inquiryOpen, setInquiryOpen, filteredInquiryData, handleSelectContract
    } = hookData;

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

    const tools = (
        <></>
    );

    return (
        <StepFormLayout
            header={
                <StickyFormHeader
                    title="บันทึกสรุปรายได้ประจำเดือนรายสัญญา"
                    icon={TbReceipt}
                    onBack={handleGoBack}
                    onSave={handleSave}
                    onNew={onStartNew}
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
            tools={tools}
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
                        <TbReceipt className="text-primary-500 w-6 h-6" /> <PageTitle>ข้อมูลสรุปรายได้</PageTitle>
                    </div>
                    <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
                        {form.contractNo ? `View Mode / ${form.contractNo}` : 'รายการใหม่'}
                    </BodyText>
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