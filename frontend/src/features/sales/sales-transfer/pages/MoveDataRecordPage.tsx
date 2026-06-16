import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TbDoorExit, TbFileInvoice, TbCar, TbPlus, TbX
} from 'react-icons/tb';
import { StepFormLayout, StickyFormHeader } from '@/components';
import { SegmentedControl, LookupField, LookupModal } from '@/components/forms';
import { InstallmentTableModal } from '../components/InstallmentTableModal';
import { ContractDetailsModal } from '../components/ContractDetailsModal';
import ActionSpeedDial from '@/components/navigation/ActionSpeedDial';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import Swal from 'sweetalert2';
import { Alert } from '@/utils/sweetalert';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';

type SaleType = 'installment' | 'cash_credit' | 'wholesale_finance' | 'wholesale_agent';

const MoveDataRecordPage: React.FC = () => {
  const navigate = useNavigate();
  const [saleType, setSaleType] = useState<SaleType>('installment');
  const [contractNo, setContractNo] = useState('');
  const [branch, setBranch] = useState('');
  
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isInstallmentModalOpen, setIsInstallmentModalOpen] = useState(false);
  const [isContractDetailsOpen, setIsContractDetailsOpen] = useState(false);

  const [isTransactionActive, setIsTransactionActive] = useState(false);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive,
    onConfirmLeave: () => {
      setIsTransactionActive(false);
      navigate('/sales-transfer/moved-system-data/dashboard');
    },
    backUrl: '/sales-transfer/moved-system-data/dashboard'
  });

  const handleStartNew = () => {
    Swal.fire({
      title: 'ยืนยันเริ่มรายการใหม่?',
      text: 'ข้อมูลที่คุณกรอกหรือค้นหาไว้จะถูกล้างทั้งหมด',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        setContractNo('');
        setBranch('');
        setSaleType('installment');
        setIsTransactionActive(true);
      }
    });
  };

  const handleSave = () => {
    if (!contractNo) {
      Swal.fire({
        title: 'แจ้งเตือน',
        text: 'กรุณาค้นหาและตรวจสอบข้อมูลสัญญาก่อนบันทึก',
        icon: 'error',
        confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316'
      });
      return;
    }

    Swal.fire({
      title: 'ยืนยันการบันทึกย้ายข้อมูล?',
      text: `ต้องการย้ายข้อมูลสัญญา ${contractNo} ใช่หรือไม่?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'บันทึกข้อมูล',
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'กำลังบันทึก...',
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading()
        });
        
        setTimeout(() => {
          Swal.fire({
            title: 'บันทึกสำเร็จ',
            text: 'ระบบได้ทำการย้ายข้อมูลเรียบร้อยแล้ว',
            icon: 'success',
            confirmButtonColor: '#10b981'
          });
          setContractNo('');
          setBranch('');
          setIsTransactionActive(false);
        }, 1200);
      }
    });
  };

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={
          <StickyFormHeader 
            title="บันทึกย้ายข้อมูล" 
            subtitle="ย้ายข้อมูลออกจากระบบงาน (เฉพาะสัญญาที่ชำระหมดแล้วเท่านั้น)"
            icon={TbDoorExit}
            onNew={handleStartNew}
            onInquiry={() => setIsContractModalOpen(true)}
            onSave={handleSave}
            saveLabel="บันทึกย้ายข้อมูล"
            isNew={!contractNo}
            newLabel={isTransactionActive ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
            newIcon={isTransactionActive ? TbX : TbPlus}
            onBack={handleGoBack}
            docNo={contractNo || '--'}
          />
        }
        steps={[{ id: 'main', title: 'ข้อมูลหลัก', isActive: true, onClick: () => {} }]}
        tools={null}
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          {!isTransactionActive && (
            <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มทำรายการ')}
            />
          )}
          
          <div className="p-6 space-y-6">
            <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm flex flex-col gap-6">
              <div className="w-full">
                <SegmentedControl<SaleType>
                  label="ประเภทการขาย"
                  options={[
                    { label: 'ขายผ่อน', value: 'installment' },
                    { label: 'ขายสด/เชื่อ', value: 'cash_credit' },
                    { label: 'ขายส่งไฟแนนซ์', value: 'wholesale_finance' },
                    { label: 'ขายส่งเอเย่นต์', value: 'wholesale_agent' }
                  ]}
                  value={saleType}
                  onChange={setSaleType}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LookupField
                  label="เลขที่สัญญา"
                  value={contractNo}
                  onClick={() => setIsContractModalOpen(true)}
                  placeholder="ค้นหาเลขที่สัญญา"
                />
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-650 uppercase tracking-wide px-0.5">สาขา</label>
                  <input
                    type="text"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="h-[42px] w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-[15px] font-medium text-gray-800 focus:border-accent-400 focus:outline-none focus:ring-4 focus:ring-accent-500/10 shadow-sm transition-all"
                    placeholder="สาขาของสัญญา"
                  />
                </div>
              </div>

              {contractNo && (
                <div className="flex justify-end pt-4">
                  <button
                    onClick={() => setIsContractDetailsOpen(true)}
                    className="px-6 py-2.5 bg-accent-50 hover:bg-accent-100 text-accent-600 font-medium rounded-xl transition-all flex items-center gap-2 border border-accent-200"
                  >
                    <TbFileInvoice size={20} />
                    ดูข้อมูลสัญญาและรายละเอียดตัวรถ
                  </button>
                </div>
              )}
            </div>

            <DashboardMainTable
              title="ผู้ค้ำประกัน"
              subtitle="ข้อมูลผู้ค้ำประกันของสัญญาที่เลือก"
              icon={TbDoorExit}
              isWhiteHeader={true}
              columns={[
                { header: 'รหัสลูกค้า', key: 'customerCode' },
                { header: 'คำนำหน้า', key: 'prefix' },
                { header: 'ชื่อ', key: 'firstName' },
                { header: 'นามสกุล', key: 'lastName' },
              ]}
              data={[]}
              emptyMessage="ไม่พบข้อมูลในระบบ"
            />

            <div className="bg-amber-50 border border-amber-200 rounded-3xl p-8 text-sm text-amber-800 leading-relaxed text-center shadow-sm">
              <p className="font-bold text-base text-amber-900 mb-2">**โปรดอ่านคำเตือนก่อนทำรายการ**</p>
              <p className="max-w-3xl mx-auto font-medium">
                หัวข้อนี้เป็นการย้ายข้อมูลที่ชำระเงินหมดแล้วออกจากระบบงานเดิม หลังจากทำรายการนี้แล้ว
                ข้อมูลต่างๆของสัญญานี้จะถูกลบออกจากระบบงานเดิมทั้งหมด หากดูรายงานต่างๆ ย้อนหลังข้อมูล
                อาจไม่ถูกต้อง และจะไม่สามารถดึงข้อมูลกลับเข้าสู่ระบบเดิมได้อีก และไม่สามารถแก้ไขรายการต่างๆ 
                ของสัญญานี้ได้อีก
              </p>
              <p className="font-black text-red-650 mt-5 text-base bg-red-50 border border-red-100 inline-block px-6 py-2 rounded-2xl shadow-sm">
                ** เฉพาะสัญญาที่ชำระหมดแล้วเท่านั้น **
              </p>
            </div>
          </div>
        </div>
      </StepFormLayout>

      <ActionSpeedDial 
        actions={['installment_table']} 
        onAction={(action) => {
          if (action === 'installment_table') {
            setIsInstallmentModalOpen(true);
          }
        }}
      />

      <LookupModal
        open={isContractModalOpen}
        onClose={() => setIsContractModalOpen(false)}
        title="ค้นหาเลขที่สัญญา"
        columns={[
          { key: 'branch', label: 'สาขา' },
          { key: 'contractNo', label: 'เลขสัญญา' },
          { key: 'customerCode', label: 'รหัสลูกค้า' },
          { key: 'firstName', label: 'ชื่อ' },
          { key: 'lastName', label: 'สกุล' },
          { key: 'chassisNo', label: 'เลขตัวถัง' },
          { key: 'reservationNo', label: 'เลขใบจอง' },
          { key: 'saleType', label: 'ประเภทการขาย' }
        ]}
        data={[]}
        onSelect={(item) => {
          setContractNo(item.contractNo);
          setIsContractModalOpen(false);
        }}
      />

      <InstallmentTableModal 
        isOpen={isInstallmentModalOpen}
        onClose={() => setIsInstallmentModalOpen(false)}
      />

      <ContractDetailsModal
        isOpen={isContractDetailsOpen}
        onClose={() => setIsContractDetailsOpen(false)}
      />
    </div>
  );
};

export default MoveDataRecordPage;
