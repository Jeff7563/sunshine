/**
 * Sunshine V4 Design Standard — Style Guide & Component Playground
 * ที่รวบรวมตัวอย่างการใช้งานคอมโพเนนต์ส่วนกลางของระบบ Sunshine ERP
 * เพื่อความถูกต้องและเป็นมาตรฐานเดียวกันทั้งโครงการ
 */

import React, { useState } from 'react';
import {
  TbPalette,
  TbTable,
  TbCopy,
  TbCheck,
  TbInfoCircle,
  TbMotorbike,
  TbTools,
  TbGridDots,
  TbLoader
} from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';

// นำเข้า Shared Components ส่วนกลาง
import {
  PageHeader,
  DashboardMainTable,
  SummaryCard,
  StatusBadge,
  LookupModal,
  LookupField,
  ScrollToTop,
  EmptyState,
  StickyFormHeader,
  ActionSpeedDial,
  Skeleton,
  TableSkeleton,
  PageTitle,
  SectionTitle,
  BodyText
} from '@/components';

import { DateFilterValue } from '@/components/DashboardMainTable';

// ─── HELPER: CODE PREVIEW CARD ────────────────────────────────────────────────
interface CodePlaygroundProps {
  title: string;
  description: string;
  preview: React.ReactNode;
  code: string;
}

const CodePlayground: React.FC<CodePlaygroundProps> = ({ title, description, preview, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
      {/* Visual Preview Area */}
      <div className="p-6 border-b border-gray-100 bg-gray-50/30">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-sm font-bold text-gray-800 tracking-tight">{title}</span>
            <p className="text-xs text-gray-400 font-medium mt-0.5">{description}</p>
          </div>
          <span className="px-2.5 py-0.5 bg-orange-50 text-[10px] text-orange-600 font-bold border border-orange-100 rounded-md uppercase tracking-wider">
            Live Preview
          </span>
        </div>
        <div className="p-6 bg-white rounded-xl border border-gray-100 shadow-inner flex items-center justify-center min-h-[100px]">
          <div className="w-full">{preview}</div>
        </div>
      </div>

      {/* Code Area */}
      <div className="relative">
        <pre className="text-xs bg-[#0A0A0A] text-gray-300 p-5 font-mono overflow-x-auto leading-relaxed max-h-[300px] border-t border-gray-800">
          {code}
        </pre>
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 px-3 py-1.5 bg-gray-800/80 hover:bg-gray-700/80 text-gray-400 hover:text-white rounded-lg transition-all flex items-center gap-1.5 text-[11px] font-semibold border border-gray-700/50 backdrop-blur-sm"
        >
          {copied ? (
            <>
              <TbCheck className="text-emerald-500" size={13} />
              <span className="text-emerald-500 font-bold">คัดลอกแล้ว!</span>
            </>
          ) : (
            <>
              <TbCopy size={13} />
              <span>คัดลอกโค้ด</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const StockDesignStandardV4 = () => {
  // ── States for playground interactive demos ──
  const [activeBadgeStatus, setActiveBadgeStatus] = useState<string>('pending');
  const [activeSummaryColor, setActiveSummaryColor] = useState<'orange' | 'emerald' | 'amber' | 'blue' | 'purple'>('orange');
  const [activeSummaryValue, setActiveSummaryValue] = useState<number>(45);

  // Table State
  const [dateFilterVal, setDateFilterVal] = useState<DateFilterValue>({
    mode: 'range',
    from: '',
    to: '',
  });
  const [tableLoading, setTableLoading] = useState(false);

  // Lookup State
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const [lookupValue, setLookupValue] = useState('');

  // Lookup Mock Data
  const lookupColumns = [
    { key: 'code', label: 'รหัสสินค้า', width: '25%' },
    { key: 'name', label: 'ชื่อรายการรถยนต์', width: '50%' },
    { key: 'type', label: 'ประเภท', width: '25%', align: 'center' as const }
  ];
  
  const lookupData = [
    { id: 1, code: 'WAVE-110I', name: 'Honda Wave 110i (2026)', type: 'รถใหม่' },
    { id: 2, code: 'NMAX-155', name: 'Yamaha NMAX 155 (2025)', type: 'รถใหม่' },
    { id: 3, code: 'Z400-ABS', name: 'Kawasaki Z400 Special Edition', type: 'มือสอง' },
    { id: 4, code: 'SCOOPY-I', name: 'Honda Scoopy-i Club12', type: 'รถใหม่' },
    { id: 5, code: 'VESPA-150', name: 'Vespa Sprint 150 ABS', type: 'มือสอง' },
  ];

  // Dummy Table Data
  interface TableRow {
    id: string;
    docNo: string;
    date: string;
    item: string;
    amount: string;
    status: string;
  }

  const tableColumns = [
    { header: 'เลขที่เอกสาร', key: 'docNo', sortable: true },
    { header: 'วันที่บันทึก', key: 'date', sortable: true },
    { header: 'รายการสินค้า', key: 'item', sortable: true },
    { header: 'จำนวนเงิน', key: 'amount', sortable: true, align: 'right' as const },
    {
      header: 'สถานะ',
      key: 'status',
      sortable: true,
      align: 'center' as const,
      render: (row: TableRow) => <StatusBadge status={row.status} />
    }
  ];

  const tableData: TableRow[] = [
    { id: '1', docNo: 'RCV-2026-001', date: '2026-05-19', item: 'Honda Wave 110i (สีแดง-ดำ)', amount: '48,500.00', status: 'completed' },
    { id: '2', docNo: 'RCV-2026-002', date: '2026-05-18', item: 'Yamaha NMAX 155 (สีเทา-ดำ)', amount: '92,900.00', status: 'pending' },
    { id: '3', docNo: 'TRF-2026-015', date: '2026-05-17', item: 'Kawasaki Z400 (สีเขียว)', amount: '186,000.00', status: 'cancelled' },
    { id: '4', docNo: 'RCV-2026-003', date: '2026-05-16', item: 'Vespa Sprint 150 (สีเหลือง)', amount: '135,000.00', status: 'approved' },
    { id: '5', docNo: 'TRF-2026-016', date: '2026-05-15', item: 'Honda Scoopy-i (สีชมพู)', amount: '53,000.00', status: 'draft' }
  ];

  const handleLookupSelect = (row: any) => {
    setLookupValue(`${row.code} - ${row.name}`);
    Alert.success('เลือกข้อมูลสำเร็จ', `คุณได้เลือก ${row.name} เรียบร้อยแล้ว`);
  };

  const simulateLoading = () => {
    setTableLoading(true);
    setTimeout(() => {
      setTableLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 1. Page Header (Shared Component) */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-[1600px] mx-auto px-6 py-1">
          <PageHeader
            title="คู่มือมาตรฐานการออกแบบ V4 (Style Guide)"
            breadcrumbs={[
              { label: 'แดชบอร์ดข้อมูล' },
              { label: 'คู่มือระบบดีไซน์ V4', active: true },
            ]}
          />
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-10 space-y-12">
        {/* ═══ THEME COLOR SYSTEM (70/20/5/5) ═══ */}
        <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
            <div className="p-3 bg-orange-50 text-orange-500 rounded-lg border border-orange-100">
              <TbPalette size={24} />
            </div>
            <div>
              <SectionTitle>Theme Ratio System (สัดส่วนชุดสี McLaren 70/20/5/5)</SectionTitle>
              <BodyText className="text-gray-400 font-medium text-xs mt-0.5">การจัดสัดส่วนสีเพื่อความสะอาดตา ส้มเด่น สง่างาม และเป็นมิตรกับระบบ ERP</BodyText>
            </div>
          </div>

          {/* Interactive visual bar */}
          <div className="space-y-4">
            <div className="flex h-16 rounded-xl overflow-hidden border border-gray-200 shadow-inner text-xs font-bold font-mono">
              <div className="bg-white flex items-center justify-center text-gray-400" style={{ width: '70%' }}>
                WHITE 70% (พื้นหลัก / Content)
              </div>
              <div className="bg-orange-500 flex items-center justify-center text-white" style={{ width: '20%' }}>
                ORANGE 20% (Accent / ปุ่มหลัก)
              </div>
              <div className="bg-gray-950 flex items-center justify-center text-gray-400" style={{ width: '5%' }}>
                BLACK 5%
              </div>
              <div className="bg-gray-400 flex items-center justify-center text-white" style={{ width: '5%' }}>
                GRAY 5%
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
              <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center gap-4">
                <div className="h-12 w-12 bg-white border-2 border-gray-200 rounded-lg flex items-center justify-center font-bold text-gray-300">Aa</div>
                <div>
                  <BodyText className="text-gray-900 font-semibold text-sm">#FFFFFF (Pure White)</BodyText>
                  <BodyText className="text-gray-400 text-xs font-medium">พื้นหลังหลัก / Card / พื้นตาราง</BodyText>
                </div>
              </div>
              <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center gap-4">
                <div className="h-12 w-12 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-white">Aa</div>
                <div>
                  <BodyText className="text-gray-900 font-semibold text-sm">#F97316 (Kinetic Orange)</BodyText>
                  <BodyText className="text-gray-400 text-xs font-medium">ปุ่มหลัก / สถานะ active / ไฮไลท์พิเศษ</BodyText>
                </div>
              </div>
              <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center gap-4">
                <div className="h-12 w-12 bg-[#0A0A0A] rounded-lg flex items-center justify-center font-bold text-white">Aa</div>
                <div>
                  <BodyText className="text-gray-900 font-semibold text-sm">#0A0A0A (Deep Black)</BodyText>
                  <BodyText className="text-gray-400 text-xs font-medium">Header หลัก / หัวตาราง / Sidebar</BodyText>
                </div>
              </div>
              <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center gap-4">
                <div className="h-12 w-12 bg-[#9CA3AF] rounded-lg flex items-center justify-center font-bold text-white">Aa</div>
                <div>
                  <BodyText className="text-gray-900 font-semibold text-sm">#9CA3AF (Neutral Grey)</BodyText>
                  <BodyText className="text-gray-400 text-xs font-medium">ข้อความรอง / เส้นแบ่งขอบ / ตัวคั่น</BodyText>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ COMPONENT PREVIEWS & CODE ═══ */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          
          {/* Typography System */}
          <CodePlayground
            title="Typography (ระบบฟอนต์และตัวอักษร)"
            description="มาตรฐานความหนาและขนาดตัวอักษร 3 ระดับเพื่อความเป็นระเบียบเรียบร้อย"
            preview={
              <div className="space-y-4 text-left">
                <div className="border-b border-gray-100 pb-3">
                  <PageTitle>นี่คือ PageTitle สำหรับหัวข้อหน้า (24px)</PageTitle>
                </div>
                <div className="border-b border-gray-100 pb-3">
                  <SectionTitle>นี่คือ SectionTitle สำหรับหัวข้อการ์ดหรือหัวข้อรอง (20px)</SectionTitle>
                </div>
                <div>
                  <BodyText>นี่คือ BodyText สำหรับเนื้อหาทั่วไป ป้ายชื่อฟอร์ม และข้อความตาราง (16px)</BodyText>
                </div>
              </div>
            }
            code={`import { PageTitle, SectionTitle, BodyText } from '@/components';

// 1. หัวข้อหน้าหลัก (h1 - 24px)
<PageTitle>การจัดการสต็อกและคลังสินค้า</PageTitle>

// 2. หัวข้อกลุ่มข้อมูล/การ์ด (h2 - 20px)
<SectionTitle>ประวัติการโอนย้ายสินค้า</SectionTitle>

// 3. เนื้อหา หรือข้อความทั่วไป (p - 16px)
<BodyText>รายละเอียดของผู้รับมอบหมายงาน...</BodyText>`}
          />

          {/* StatusBadge Component */}
          <CodePlayground
            title="StatusBadge (ป้ายแสดงสถานะ)"
            description="ป้ายบอกสถานะสไตล์ ERP แบบ muted ถนอมสายตา และไม่แย่งสายตาตัวหนังสือหลัก"
            preview={
              <div className="space-y-6 text-left">
                {/* Visual Badges Showcase */}
                <div className="flex flex-wrap gap-3">
                  <StatusBadge status="pending" />
                  <StatusBadge status="completed" />
                  <StatusBadge status="approved" />
                  <StatusBadge status="cancelled" />
                  <StatusBadge status="draft" />
                  <StatusBadge status="inprogress" />
                </div>

                {/* Interactive Playground */}
                <div className="p-4 bg-orange-50/20 border border-orange-100 rounded-xl flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500">ทดสอบเลือกสถานะ:</span>
                    <select
                      value={activeBadgeStatus}
                      onChange={(e) => setActiveBadgeStatus(e.target.value)}
                      className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-700 outline-none"
                    >
                      <option value="pending">pending (รอดำเนินการ)</option>
                      <option value="completed">completed (เสร็จสิ้น)</option>
                      <option value="approved">approved (อนุมัติแล้ว)</option>
                      <option value="cancelled">cancelled (ยกเลิกแล้ว)</option>
                      <option value="draft">draft (แบบร่าง)</option>
                      <option value="inprogress">inprogress (กำลังดำเนินการ)</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 bg-white px-4 py-1.5 border border-gray-100 rounded-lg">
                    <span className="text-xs text-gray-400 font-medium">ผลลัพธ์:</span>
                    <StatusBadge status={activeBadgeStatus} showDot size="md" />
                  </div>
                </div>
              </div>
            }
            code={`import { StatusBadge } from '@/components';

// แบบมาตรฐาน (ขนาดเล็ก sm พร้อมมีจุดสถานะ)
<StatusBadge status="pending" />
<StatusBadge status="completed" />

// แบบกำหนดข้อความและขนาดเฉพาะเจาะจง
<StatusBadge status="approved" label="อนุมัติพิเศษ" size="md" />

// แบบปิดจุดกลมนำหน้าสถานะ
<StatusBadge status="cancelled" showDot={false} />`}
          />

          {/* SummaryCard Component */}
          <CodePlayground
            title="SummaryCard (การ์ดแสดงผลสรุปข้อมูล)"
            description="การ์ด Metric สรุปยอดรวม ที่ปรับปรุงให้เป็นแบบ ERP Flat พร้อมแถบสี left-accent"
            preview={
              <div className="space-y-6 text-left">
                {/* 2 Cards side by side */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <SummaryCard
                    icon={TbMotorbike}
                    label="จำนวนรถยนต์ในสต็อกทั้งหมด"
                    value={activeSummaryValue}
                    unit="คัน"
                    color={activeSummaryColor}
                    isActive={true}
                  />
                  <SummaryCard
                    icon={TbTools}
                    label="จำนวนงานซ่อมที่ค้างอยู่"
                    value="12 / 20"
                    unit="รายการ"
                    color="emerald"
                    isActive={false}
                  />
                </div>

                {/* Interactive controller */}
                <div className="p-4 bg-orange-50/20 border border-orange-100 rounded-xl flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-gray-500">ปรับโทนสีการ์ด:</span>
                    <select
                      value={activeSummaryColor}
                      onChange={(e) => setActiveSummaryColor(e.target.value as any)}
                      className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-xs font-bold text-gray-700 outline-none"
                    >
                      <option value="orange">ส้ม (orange)</option>
                      <option value="emerald">เขียว (emerald)</option>
                      <option value="amber">เหลือง (amber)</option>
                      <option value="blue">น้ำเงิน (blue)</option>
                      <option value="purple">ม่วง (purple)</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-500">ปรับค่าตัวเลข:</span>
                    <button
                      onClick={() => setActiveSummaryValue(v => Math.max(0, v - 5))}
                      className="px-2.5 py-1 bg-white border border-gray-200 rounded text-xs font-bold text-gray-600 hover:border-orange-400"
                    >
                      - 5
                    </button>
                    <button
                      onClick={() => setActiveSummaryValue(v => v + 5)}
                      className="px-2.5 py-1 bg-white border border-gray-200 rounded text-xs font-bold text-gray-600 hover:border-orange-400"
                    >
                      + 5
                    </button>
                  </div>
                </div>
              </div>
            }
            code={`import { SummaryCard } from '@/components';
import { TbMotorbike, TbTools } from 'react-icons/tb';

// 1. การ์ดสถานะ Active (สีเด่นพร้อมแถบขอบซ้ายชัดเจน)
<SummaryCard
  icon={TbMotorbike}
  label="จำนวนรถยนต์ในสต็อกทั้งหมด"
  value={45}
  unit="คัน"
  color="orange"
  isActive={true}
/>

// 2. การ์ดสถานะ Inactive (ขอบเรียบง่าย ค้นหาแบบ hover)
<SummaryCard
  icon={TbTools}
  label="จำนวนงานซ่อมที่ค้างอยู่"
  value="12 / 20"
  unit="รายการ"
  color="emerald"
  isActive={false}
  onClick={() => console.log('Click summary!')}
/>`}
          />

          {/* Lookup Input & LookupModal Integration */}
          <CodePlayground
            title="Lookup Search System (ระบบค้นหาระหว่างตาราง)"
            description="ช่องค้นหาข้อมูลแบบต่อเนื่อง พร้อมหน้าต่าง Pop-up แสดงข้อมูลแบบดึงกลับข้อมูลหน้าจอ"
            preview={
              <div className="space-y-4 text-left">
                <div className="max-w-[400px]">
                  <LookupField
                    label="เลือกรถยนต์ที่ต้องการบันทึก"
                    placeholder="คลิกปุ่มสีส้มเพื่อเลือกจากรายชื่อ..."
                    value={lookupValue}
                    onClick={() => setIsLookupOpen(true)}
                    required
                  />
                </div>
                {lookupValue && (
                  <button
                    onClick={() => setLookupValue('')}
                    className="text-xs text-rose-500 font-bold hover:underline"
                  >
                    ล้างข้อมูลที่เลือก
                  </button>
                )}

                {/* Real Interactive LookupModal component */}
                <LookupModal
                  open={isLookupOpen}
                  title="เลือกรายชื่อรถยนต์ส่วนกลาง"
                  columns={lookupColumns}
                  data={lookupData}
                  onSelect={handleLookupSelect}
                  onClose={() => setIsLookupOpen(false)}
                  selectedRowId={lookupValue ? 1 : null}
                />
              </div>
            }
            code={`import { useState } from 'react';
import { LookupField, LookupModal } from '@/components';

const [openModal, setOpenModal] = useState(false);
const [selectedCar, setSelectedCar] = useState('');

const columns = [
  { key: 'code', label: 'รหัสสินค้า', width: '25%' },
  { key: 'name', label: 'ชื่อรายการรถยนต์', width: '50%' }
];

const mockData = [
  { id: 1, code: 'WAVE-110I', name: 'Honda Wave 110i (2026)' },
  { id: 2, code: 'NMAX-155', name: 'Yamaha NMAX 155 (2025)' }
];

return (
  <>
    <LookupField
      label="เลือกรถยนต์ที่ต้องการบันทึก"
      placeholder="เลือกรายชื่อรถยนต์..."
      value={selectedCar}
      onClick={() => setOpenModal(true)}
      required
    />

    <LookupModal
      open={openModal}
      title="เลือกรายชื่อรถยนต์ส่วนกลาง"
      columns={columns}
      data={mockData}
      onSelect={(row) => setSelectedCar(row.code + ' - ' + row.name)}
      onClose={() => setOpenModal(false)}
    />
  </>
);`}
          />
        </div>

        {/* ═══ DASHBOARD MAIN TABLE SECTION (FULL-WIDTH) ═══ */}
        <section className="space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-orange-50 text-orange-500 rounded-lg border border-orange-100">
                <TbTable size={24} />
              </div>
              <div>
                <SectionTitle>DashboardMainTable (ตารางแสดงผลข้อมูลหลัก)</SectionTitle>
                <BodyText className="text-gray-400 font-medium text-xs mt-0.5">
                  ตารางมาตรฐาน V4 ที่มาพร้อม Header สีดำเข้มขอบส้ม (McLaren 5%), เส้นคั่นตารางแนวตั้ง (Column Dividers) และบิวท์อินระบบ Date Filter
                </BodyText>
              </div>
            </div>

            <button
              onClick={simulateLoading}
              className="px-4 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-xs font-bold text-orange-600 flex items-center gap-2 transition-all"
            >
              <TbLoader className={tableLoading ? 'animate-spin' : ''} size={15} />
              <span>จำลองสถานะการโหลดข้อมูล</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-8">
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm p-6 space-y-6">
              {/* Actual Running Table Demonstration */}
              <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                <DashboardMainTable
                  title="ตารางแสดงข้อมูลรถและสถานะการขายล่าสุด"
                  subtitle="ตัวอย่างข้อมูลตารางพร้อมทำงาน"
                  icon={TbMotorbike}
                  loading={tableLoading}
                  columns={tableColumns}
                  data={tableData}
                  dateFilter={{
                    value: dateFilterVal,
                    onChange: setDateFilterVal,
                    label: 'กรองช่วงเวลาบันทึก',
                  }}
                  onRowClick={(row) => Alert.info(`คลิกตาราง`, `คุณกดแถวเลขที่: ${row.docNo}`)}
                  pagination={{
                    currentPage: 1,
                    totalItems: 5,
                    pageSize: 10,
                    onPageChange: (page) => console.log('Page:', page),
                    onPageSizeChange: (size) => console.log('Page Size:', size),
                  }}
                />
              </div>

              {/* Code Explanation */}
              <CodePlayground
                title="ตาราง DashboardMainTable JSX Integration"
                description="คัดลอกส่วนสคริปต์นี้เพื่อไปประยุกต์ใช้กับหน้าแสดงผลในหน้าจอต่างๆ"
                preview={
                  <div className="flex items-center gap-4 text-xs font-medium text-gray-500 bg-gray-50 p-4 rounded-lg">
                    <TbInfoCircle className="text-orange-500" size={18} />
                    <span>สังเกตการสร้างอาเรย์ columns และวิธีส่ง props เข้าไปในตัวคอมโพเนนต์หลักด้านล่าง</span>
                  </div>
                }
                code={`import { DashboardMainTable, StatusBadge } from '@/components';
import { TbMotorbike } from 'react-icons/tb';

// 1. กำหนดรูปแบบคอลัมน์ของตาราง
const columns = [
  { header: 'เลขที่เอกสาร', key: 'docNo', sortable: true },
  { header: 'วันที่บันทึก', key: 'date', sortable: true },
  { header: 'รายการสินค้า', key: 'item', sortable: true },
  { 
    header: 'จำนวนเงิน', 
    key: 'amount', 
    sortable: true, 
    align: 'right' 
  },
  {
    header: 'สถานะ',
    key: 'status',
    align: 'center',
    render: (status) => <StatusBadge status={status} />
  }
];

// 2. เรียกใช้งานใน Component หน้าหลัก
return (
  <DashboardMainTable
    title="ตารางแสดงข้อมูลรถและสถานะการขายล่าสุด"
    subtitle="ระบบบันทึกรายการนำเข้าย้อนหลัง"
    icon={TbMotorbike}
    columns={columns}
    data={itemsData}
    loading={isLoading}
    dateFilter={{
      value: dateFilter,
      onChange: setDateFilter,
      label: 'กรองข้อมูลวันที่'
    }}
    onRowClick={(row) => handleRowDetails(row)}
    pagination={{
      currentPage: page,
      totalItems: total,
      pageSize: size,
      onPageChange: setPage,
      onPageSizeChange: setSize
    }}
  />
);`}
              />
            </div>
          </div>
        </section>

        {/* ═══ STICKY FORM HEADER & SKELETONS ═══ */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* StickyFormHeader Demo */}
          <CodePlayground
            title="StickyFormHeader (แถบเครื่องมือควบคุมการบันทึกฟอร์ม)"
            description="เครื่องมือที่ตรึงอยู่ด้านบนตลอดเวลา เพื่อจัดการปุ่มบันทึกและปุ่มเริ่มรายการใหม่"
            preview={
              <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm p-2 text-left">
                <StickyFormHeader
                  title="ฟอร์มบันทึกรายการโอนย้ายรถยนต์"
                  icon={TbTools}
                  breadcrumbs={[
                    { label: 'สต๊อกสินค้า' },
                    { label: 'รายการโอนย้าย', active: true },
                  ]}
                  onBack={() => Alert.info('กดย้อนกลับ', 'ระบบเตรียมย้อนกลับไปหน้าก่อนหน้า')}
                  recorderName="คุณ ณัฐภัทร ใจกว้าง"
                  recordDate="19/05/2026 16:24"
                  onSave={() => Alert.success('บันทึกสำเร็จ', 'ระบบบันทึกเอกสารให้เรียบร้อยแล้ว')}
                  onNew={() => Alert.info('สร้างฟอร์มใหม่', 'เปิดช่องฟอร์มเปล่าเพื่อเริ่มกรอกข้อมูลใหม่')}
                />
              </div>
            }
            code={`import { StickyFormHeader } from '@/components';

<StickyFormHeader
  title="ฟอร์มบันทึกรายการโอนย้ายรถยนต์"
  lastEditor="คุณ ณัฐภัทร ใจกว้าง"
  lastEditedAt="19/05/2026 16:24"
  onSave={handleSaveData}
  onNew={handleResetForm}
/>`}
          />

          {/* Skeleton Loaders */}
          <CodePlayground
            title="TableSkeleton & Skeleton (เครื่องมือแสดงขณะโหลดหน้า)"
            description="แสดงโครงร่างข้อมูลจาง ๆ ในจังหวะที่ดึงข้อมูลจาก Server ช่วยลดความกระตุก"
            preview={
              <div className="bg-white border border-gray-100 rounded-xl p-6 space-y-4 text-left">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-12 h-12 rounded-lg" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
                <div className="border-t border-gray-50 pt-4">
                  <TableSkeleton rows={2} cols={3} />
                </div>
              </div>
            }
            code={`import { Skeleton, TableSkeleton } from '@/components';

// 1. กล่องเหลี่ยมหรือรูปภาพกลม
<Skeleton className="w-12 h-12 rounded-lg" />
<Skeleton className="h-4 w-1/3" />

// 2. โครงร่างตารางแถวข้อมูล
<TableSkeleton rows={3} cols={5} />`}
          />

          {/* EmptyState Component */}
          <CodePlayground
            title="EmptyState (สถานะข้อมูลว่างเปล่า)"
            description="แสดงการ์ดเปล่าสอดคล้องธีมสีส้มเพื่อให้ข้อมูลมีระดับเมื่อยังไม่มีแถวของเอกสาร"
            preview={
              <div className="border border-gray-100 rounded-xl overflow-hidden bg-white text-left p-4">
                <EmptyState
                  onAction={() => Alert.info('สร้างข้อมูลใหม่', 'พร้อมกรอกข้อมูลฟอร์ม')}
                  description="ขณะนี้ไม่มีใบรับรถยนต์ในสต็อกค้างอยู่ กรุณากดปุ่มสร้างใหม่เพื่อเริ่มต้นลงบันทึกใบสั่งงานคันแรก"
                />
              </div>
            }
            code={`import { EmptyState } from '@/components';

<EmptyState
  description="ขณะนี้ไม่มีข้อมูลสินค้าในสต็อกค้างอยู่ กรุณากดสร้างใหม่เพื่อเริ่มกรอก..."
  onAction={handleCreateNewItem}
/>`}
          />

          {/* Speed Dial & Others */}
          <CodePlayground
            title="ActionSpeedDial & Floating Features"
            description="เมนูปุ่มกดลอยตัวฝั่งซ้ายของหน้าจอ (Speed Dial) สำหรับเรียกใช้งานพิมพ์เอกสารประเภทต่างๆ"
            preview={
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-left flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center font-bold shadow-lg shadow-orange-200">
                    <TbGridDots size={24} />
                  </div>
                  <div>
                    <BodyText className="text-gray-800 font-bold text-sm">ActionSpeedDial ปุ่มลอยตัว</BodyText>
                    <BodyText className="text-gray-400 text-xs font-semibold">มองหาปุ่มเมนูลอยตัวด้านล่างซ้ายมือของหน้าจอเพื่อเริ่มกดทดสอบใช้งาน</BodyText>
                  </div>
                </div>
              </div>
            }
            code={`import { ActionSpeedDial } from '@/components';

// 1. เรียกใช้งานในหน้าจอปกติ (จะแสดงเป็นปุ่มลอยที่มุมซ้ายล่างอัตโนมัติ)
<ActionSpeedDial
  actions={['print_form', 'receipt', 'export_excel']}
  onAction={(actionId) => handleExecuteAction(actionId)}
  onNew={() => handleOpenNewDialog()}
/>`}
          />
        </section>
      </div>

      {/* ═══ INTERACTIVE SPEED DIAL (FLOATING ACTION) ═══ */}
      <ActionSpeedDial
        actions={['print_form', 'receipt', 'export_excel', 'tax_invoice', 'delivery_note']}
        onAction={(actionId) => Alert.info('เรียกใช้ Action', `เอกสารประเภท: ${actionId} ถูกสั่งประมวลผลแล้ว`)}
        onNew={() => Alert.info('สร้างเอกสารใหม่', 'ระบบเปิดช่องสร้างฟอร์มว่างเปล่าเรียบร้อยแล้ว')}
        onImport={() => Alert.info('นำเข้าเอกสาร', 'ระบบจำลองการประมวลผลนำเข้าไฟล์ excel')}
      />

      {/* ═══ SCROLL TO TOP FLOATING BUTTON ═══ */}
      <ScrollToTop />
    </div>
  );
};

export default StockDesignStandardV4;
