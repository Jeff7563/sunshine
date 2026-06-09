import React, { useState } from 'react';
import { 
  TbTable, TbPlus, TbTrash, TbQuestionMark, 
  TbDeviceFloppy, TbX, TbDoorExit, TbFileInvoice, TbCar
} from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { SectionTitle } from '@/components/data-display/Typography';
import Button from '@/components/forms/Button';
import { SegmentedControl, LookupField, LookupModal } from '@/components/forms';
import { InstallmentTableModal } from '../components/InstallmentTableModal';
import ActionSpeedDial from '@/components/navigation/ActionSpeedDial';
import DashboardMainTable, { ColumnDefinition } from '@/components/data-display/DashboardMainTable';
import Swal from 'sweetalert2';
import { PageTitle } from '@/components/data-display/Typography';
import { FeatureCard, SummaryCard } from '@/components/data-display';
import { MdOutlinePostAdd } from 'react-icons/md';
import { FaSearch } from 'react-icons/fa';

type SaleType = 'installment' | 'cash_credit' | 'wholesale_finance' | 'wholesale_agent';

const MoveDataRecordPage: React.FC = () => {
  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [saleType, setSaleType] = useState<SaleType>('installment');
  const [contractNo, setContractNo] = useState('');
  const [branch, setBranch] = useState('');
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [isInstallmentModalOpen, setIsInstallmentModalOpen] = useState(false);

  const handleNew = () => {
    Swal.fire({
      title: 'ยืนยันเริ่มรายการใหม่?',
      text: 'ข้อมูลที่คุณกรอกหรือค้นหาไว้จะถูกล้างทั้งหมด',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#f97316', // orange-500
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        setContractNo('');
        setBranch('');
        setSaleType('installment');
      }
    });
  };

  const handleInquiry = () => {
    setIsContractModalOpen(true);
  };

  const handleSave = () => {
    if (!contractNo) {
      Swal.fire({
        title: 'แจ้งเตือน',
        text: 'กรุณาค้นหาและตรวจสอบข้อมูลสัญญาก่อนบันทึก',
        icon: 'error',
        confirmButtonColor: '#f97316'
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
          // Clear after save
          setContractNo('');
          setBranch('');
        }, 1200);
      }
    });
  };

  if (viewMode === 'dashboard') {
    return (
      <>
        <div className="space-y-6 p-8">
          {/* ─── ส่วนหัว ─── */}
          <section className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-orange-50 rounded-lg border border-orange-100 text-orange-500 shadow-sm">
                <TbDoorExit size={22} />
              </div>
              <div>
                <PageTitle>บันทึกย้ายข้อมูล</PageTitle>
              </div>
            </div>
            
            {/* ─── การกระทำด่วน ─── */}
            <SectionTitle className="pt-2 px-1">
              รายการบันทึกด่วน
            </SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <FeatureCard
                icon={MdOutlinePostAdd}
                title="สร้างการย้ายข้อมูล"
                description="บันทึกย้ายข้อมูลออกจากระบบงาน (เฉพาะสัญญาที่ชำระหมดแล้วเท่านั้น)"
                onClick={() => {
                  setContractNo('');
                  setBranch('');
                  setSaleType('installment');
                  setViewMode('form');
                }}
                variant="accent"
              />
            </div>
          </section>

          {/* ── Dashboard Stats ── */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <SummaryCard label="รายการย้ายข้อมูลทั้งหมด" value={8} unit="รายการ" icon={TbFileInvoice} color="blue" />
            <SummaryCard label="ขายผ่อน" value={5} unit="รายการ" icon={TbCar} color="emerald" />
            <SummaryCard label="ขายสด/เชื่อ" value={3} unit="รายการ" icon={TbCar} color="amber" />
          </section>

          {/* ── Table Section ── */}
          <DashboardMainTable
            title="ประวัติการย้ายข้อมูล"
            icon={TbDoorExit}
            onAsk={() => console.log('สอบถาม')}
            dateFilter={{
              value: { mode: 'all' },
              onChange: () => {},
              label: 'กรองวันที่ย้ายข้อมูล'
            }}
            searchConfig={{
              value: '',
              onChange: () => {},
              placeholder: 'ค้นหาเลขที่สัญญา...'
            }}
            columns={[
              { header: 'ประเภท', key: 'saleType' },
              { header: 'เลขที่สัญญา', key: 'contractNo' },
              { header: 'วันที่ย้าย', key: 'moveDate' },
              { header: 'ผู้บันทึก', key: 'movedBy' },
            ]}
            data={[
              { id: 1, saleType: 'ขายผ่อน', contractNo: 'CON-002', moveDate: '01/06/2026', movedBy: 'Admin' }
            ]}
          />
        </div>
      </>
    );
  }

  return (
    <div className="h-full">
      <div className="flex flex-col h-full bg-white pb-20 print:pb-0 relative">
        <StickyFormHeader 
          title="บันทึกย้ายข้อมูล" 
          subtitle="ย้ายข้อมูลออกจากระบบงาน (เฉพาะสัญญาที่ชำระหมดแล้วเท่านั้น)"
          onNew={handleNew}
          onInquiry={handleInquiry}
          onSave={handleSave}
          saveLabel="บันทึก"
          onVoid={() => console.log('ยกเลิก')}
          voidLabel="ยกเลิก"
          onBack={() => setViewMode('dashboard')}
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-6">
          
          {/* Top Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-6">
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
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-0.5">สาขา</label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="h-[42px] w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 focus:border-orange-500 focus:outline-none shadow-sm transition-all"
                  placeholder="สาขาของสัญญา"
                />
              </div>
            </div>
          </div>

          {/* Table 1: สัญญา */}
          <div className="space-y-3 pt-2">
            <div>
              <h3 className="text-lg font-bold text-gray-900">ข้อมูลสัญญา</h3>
              <p className="text-sm text-gray-500">ข้อมูลรายละเอียดสัญญาที่เกี่ยวข้อง</p>
            </div>
            <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100 text-[13px] font-bold text-gray-700">
                    <th className="px-5 py-3.5 whitespace-nowrap">สาขา</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">เลขที่สัญญา</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">รหัสลูกค้า</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">ชื่อ</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">นามสกุล</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">วันที่ขาย</th>
                    <th className="px-5 py-3.5 whitespace-nowrap text-right">ราคาขายรวมภาษี</th>
                    <th className="px-5 py-3.5 whitespace-nowrap text-right">TSALE</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-[13.5px] text-gray-500 bg-white">
                      ไม่พบข้อมูลในระบบ
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Table 2: รายละเอียดตัวรถ */}
          <div className="space-y-3 pt-2">
            <div>
              <h3 className="text-lg font-bold text-gray-900">รายละเอียดตัวรถ</h3>
              <p className="text-sm text-gray-500">บันทึกตัวเลขตัวถังและรายละเอียดรถ</p>
            </div>
            <div className="border border-gray-200 rounded-xl bg-white shadow-sm overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100 text-[13px] font-bold text-gray-700">
                    <th className="px-5 py-3.5 whitespace-nowrap">เลขตัวถัง</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">เลขเครื่อง</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">เลขอ้างอิง</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">รุ่น</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">แบบ</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">สี</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">ยี่ห้อ</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">ประเภทสินค้า</th>
                    <th className="px-5 py-3.5 whitespace-nowrap">สภาพใหม่/เก่า</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={9} className="px-5 py-8 text-center text-[13.5px] text-gray-500 bg-white">
                      ไม่พบข้อมูลในระบบ
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Warning Message */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 text-sm text-blue-800 leading-relaxed text-center">
            <p className="font-bold mb-2">**โปรดอ่าน**</p>
            <p>
              หัวข้อนี้เป็นการย้ายข้อมูลที่ชำระเงินหมดแล้วออกจากระบบงานเดิม หลังจากทำรายการนี้แล้ว
              ข้อมูลต่างๆของสัญญานี้จะถูกลบออกจากระบบงานเดิมทั้งหมด หากดูรายงานต่างๆ ย้อนหลังข้อมูล
              อาจไม่ถูกต้อง และจะไม่สามารถดึงข้อมูลกลับเข้าสู่ระบบเดิมได้อีก และไม่สามารถแก้ไขรายการต่างๆ 
              ของสัญญานี้ได้อีก ดังนั้นก่อนทำ
            </p>
            <p className="font-bold text-red-600 mt-4 text-base bg-yellow-100 inline-block px-4 py-1 rounded">
              ** เฉพาะสัญญาที่ชำระหมดแล้วเท่านั้น **
            </p>
          </div>

        </div>
      </div>

      <ActionSpeedDial 
        actions={['installment_table']} 
        onAction={(action) => {
          if (action === 'installment_table') {
            setIsInstallmentModalOpen(true);
          }
        }}
      />

      {/* Modals */}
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
    </div>
  );
};

export default MoveDataRecordPage;
