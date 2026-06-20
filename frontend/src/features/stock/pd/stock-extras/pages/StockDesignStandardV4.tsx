/**
 * Sunshine V4 Design Standard — Style Guide & Component Playground
 * McLaren Inspired Theme System: White 70% / Orange 20% / Black 5% / Gray 5%
 * Tabbed & Simplified Playground for Developers
 */

import { PageHeader, ScrollToTop, StickyFormHeader } from '@/components/layout';
import { LookupModal, LookupField, InputField, SegmentedControl, FormCard, FormSection, FormField, Button, InquiryButton, SearchBar, DatePicker } from '@/components/forms';
import { EmptyState, Skeleton, TableSkeleton } from '@/components/feedback';
import { ActionSpeedDial, SubNavbar, LineTabs } from '@/components/navigation';
import { DateFilterValue } from '@/components/data-display';
import React, { useState } from 'react';
import {
  TbPalette,
  TbTable,
  TbCopy,
  TbCheck,
  TbInfoCircle,
  TbFileDescription,
  TbMotorbike,
  TbTools,
  TbGridDots,
  TbLoader,
  TbBuildingWarehouse,
  TbCurrencyBaht,
  TbArrowsTransferDown,
  TbLayoutNavbar,
  TbAdjustments
} from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';

// นำเข้า Shared Components ส่วนกลาง
import { DashboardMainTable, SummaryCard, StatusBadge, PageTitle, FeatureCard, SectionTitle, BodyText } from '@/components/data-display';

// ─── HELPER: CODE PREVIEW CARD ────────────────────────────────────────────────
interface CodePlaygroundProps {
  title: string;
  description: string;
  preview: React.ReactNode;
  code: string;
  filePath?: string;
}

const CodePlayground: React.FC<CodePlaygroundProps> = ({ title, description, preview, code, filePath }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col">
      {/* Visual Preview Area */}
      <div className="p-5 border-b border-gray-100 bg-gray-50/20 flex-1 flex flex-col justify-between">
        <div className="mb-4">
          <div className="flex items-center justify-between">
            <BodyText as="span" className="text-xs font-medium text-gray-800 tracking-tight uppercase">{title}</BodyText>
            <BodyText as="span" className="px-2 py-0.5 bg-primary-50 text-[9px] text-primary-600 font-medium border border-primary-100 rounded uppercase tracking-wider select-none">
              Live Preview
            </BodyText>
          </div>
          <BodyText as="p" className="text-[11px] text-gray-400 font-medium mt-0.5 leading-relaxed">{description}</BodyText>

          {filePath && (
            <div className="mt-2.5 flex items-center gap-1.5 bg-gray-100/60 border border-gray-200/50 rounded-lg px-2.5 py-1.5 w-fit">
              <BodyText as="span" className="text-[9px] font-medium text-gray-400 uppercase tracking-wider select-none">File Path:</BodyText>
              <code className="text-[10px] font-mono font-semibold text-gray-600 bg-white/80 border border-gray-200/30 px-1.5 py-0.5 rounded shadow-sm select-all">
                {filePath}
              </code>
            </div>
          )}
        </div>
        <div className="p-5 bg-white rounded-xl border border-gray-100 shadow-sm flex items-center justify-center min-h-[100px] flex-1">
          <div className="w-full">{preview}</div>
        </div>
      </div>

      {/* Code Area */}
      <div className="relative border-t border-gray-100">
        <pre className="text-[11px] bg-[#0A0A0A] text-gray-300 p-4 font-mono overflow-x-auto leading-relaxed max-h-[220px] select-all">
          {code}
        </pre>
        <button
          onClick={handleCopy}
          className="absolute top-3.5 right-3.5 px-2.5 py-1.5 bg-gray-800/80 hover:bg-gray-700/80 text-gray-400 hover:text-white rounded-lg transition-all flex items-center gap-1.5 text-[10px] font-semibold border border-gray-700/50 backdrop-blur-sm shadow-sm"
        >
          {copied ? (
            <>
              <TbCheck className="text-primary-500" size={12} />
              <BodyText as="span" className="text-primary-500 font-medium">Copied!</BodyText>
            </>
          ) : (
            <>
              <TbCopy size={12} />
              <BodyText as="span">Copy Code</BodyText>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const StockDesignStandardV4 = () => {
  // ── Tab Management State ──
  const [activeTab, setActiveTab] = useState<'theme' | 'navigation' | 'data' | 'inputs' | 'layouts'>('theme');
  const [activeLineTab, setActiveLineTab] = useState('receive');

  // ── States for playground interactive demos ──
  const [activeBadgeStatus, setActiveBadgeStatus] = useState<string>('pending');
  const activeSummaryColor = 'orange';
  const activeSummaryValue = 45;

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

  // Plain Input State
  const [plainInputValue, setPlainInputValue] = useState('');
  const [plainInputError, setPlainInputError] = useState('');
  const [datePickerValue, setDatePickerValue] = useState('');

  // SegmentedControl State
  const [segmentedValue, setSegmentedValue] = useState<string>('new');
  const [segmentedVerticalValue, setSegmentedVerticalValue] = useState<string>('method1');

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

  // Mock Navbar Data
  const mockNavbarItems = [
    { id: 'tab1', label: 'รับสินค้าเข้าสต็อก', icon: TbBuildingWarehouse, path: '#' },
    { id: 'tab2', label: 'บันทึกต้นทุนสินค้ารับ', icon: TbCurrencyBaht, path: '#' },
    { id: 'tab3', label: 'การโอนย้ายสต็อก', icon: TbArrowsTransferDown, path: '#' }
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
      {/* ── Page Header ── */}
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

      <div className="max-w-[1600px] mx-auto px-6 py-8 space-y-8">

        {/* ── Sub Navigation Tabs (Unified System Selector) ── */}
        <div className="flex items-center justify-center">
          <div className="bg-white border border-gray-200 rounded-xl p-1 shadow-sm flex items-center gap-1 max-w-full overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('theme')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap outline-none
                ${activeTab === 'theme' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <TbPalette size={15} />
              ระบบชุดสีและฟอนต์ (Theme & Text)
            </button>
            <button
              onClick={() => setActiveTab('navigation')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap outline-none
                ${activeTab === 'navigation' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <TbLayoutNavbar size={15} />
              เครื่องมือนำทาง (Navigation)
            </button>
            <button
              onClick={() => setActiveTab('data')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap outline-none
                ${activeTab === 'data' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <TbTable size={15} />
              แสดงผลข้อมูล (Data & Cards)
            </button>
            <button
              onClick={() => setActiveTab('inputs')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap outline-none
                ${activeTab === 'inputs' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <TbAdjustments size={15} />
              รับข้อมูลและโหลด (Inputs & Loaders)
            </button>
            <button
              onClick={() => setActiveTab('layouts')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap outline-none
                ${activeTab === 'layouts' ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <TbGridDots size={15} />
              โครงสร้างฟอร์ม (Form Layouts)
            </button>
          </div>
        </div>

        {/* ── TAB CONTENT ── */}

        {/* TAB 1: Core System & Styles */}
        {activeTab === 'theme' && (
          <div className="space-y-8 animate-fadeIn">
            {/* Theme Ratio System */}
            <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <div className="p-2.5 bg-primary-50 text-primary-500 rounded-lg border border-primary-100">
                  <TbPalette size={20} />
                </div>
                <div>
                  <SectionTitle>Theme Ratio System (สัดส่วนสีหลัก 70/20/5/5)</SectionTitle>
                  <BodyText className="text-gray-400 font-medium text-xs mt-0.5">การจับคู่สีเพื่อสร้าง UI ที่ดูคลีนพรีเมียม สไตล์สปอร์ตโฉบเฉี่ยว (McLaren System)</BodyText>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex h-12 rounded-xl overflow-hidden border border-gray-200 shadow-inner text-[10px] font-bold font-mono">
                  <div className="bg-white flex items-center justify-center text-gray-400 border-r border-gray-100" style={{ width: '70%' }}>
                    WHITE 70% (พื้นหลัก / Content)
                  </div>
                  <div className="bg-primary-500 flex items-center justify-center text-white" style={{ width: '20%' }}>
                    ORANGE 20% (Accent)
                  </div>
                  <div className="bg-gray-950 flex items-center justify-center text-gray-400" style={{ width: '5%' }}>
                    BLACK 5%
                  </div>
                  <div className="bg-gray-400 flex items-center justify-center text-white" style={{ width: '5%' }}>
                    GRAY 5%
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                  <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center gap-3">
                    <div className="h-10 w-10 bg-white border-2 border-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-300 text-sm">Aa</div>
                    <div>
                      <BodyText className="text-gray-900 font-medium text-xs">#FFFFFF (Pure White)</BodyText>
                      <BodyText className="text-gray-400 text-[10px] font-medium">การ์ด / ตาราง / คอนเทนต์หลัก</BodyText>
                    </div>
                  </div>
                  <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center gap-3">
                    <div className="h-10 w-10 bg-primary-500 rounded-lg flex items-center justify-center font-bold text-white text-sm">Aa</div>
                    <div>
                      <BodyText className="text-gray-900 font-medium text-xs">#F97316 (Kinetic Orange)</BodyText>
                      <BodyText className="text-gray-400 text-[10px] font-medium">ปุ่มหลัก / สถานะ active / ไฮไลท์</BodyText>
                    </div>
                  </div>
                  <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center gap-3">
                    <div className="h-10 w-10 bg-gray-950 rounded-lg flex items-center justify-center font-bold text-white text-sm">Aa</div>
                    <div>
                      <BodyText className="text-gray-900 font-medium text-xs">#0A0A0A (Deep Black)</BodyText>
                      <BodyText className="text-gray-400 text-[10px] font-medium">แถบหัวตาราง / หัวมุม Navbar ย่อย</BodyText>
                    </div>
                  </div>
                  <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center gap-3">
                    <div className="h-10 w-10 bg-gray-400 rounded-lg flex items-center justify-center font-bold text-white text-sm">Aa</div>
                    <div>
                      <BodyText className="text-gray-900 font-medium text-xs">#9CA3AF (Neutral Grey)</BodyText>
                      <BodyText className="text-gray-400 text-[10px] font-medium">ข้อความรอง / เส้นแบ่งขอบ / ตัวคั่น</BodyText>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Typography System */}
            <div className="grid grid-cols-1 gap-6">
              <CodePlayground
                title="Typography System (ระบบการจัดวางข้อความ)"
                filePath="src/components/Typography.tsx"
                description="มาตรฐานการใช้ฟอนต์และสไตล์ตัวอักษร 3 ระดับเพื่อความเป็นระเบียบเรียบร้อยในระบบ"
                preview={
                  <div className="space-y-4 text-left w-full">
                    <div className="border-b border-gray-100 pb-3">
                      <PageTitle>นี่คือ PageTitle สำหรับหัวข้อหน้าจอ (24px)</PageTitle>
                    </div>
                    <div className="border-b border-gray-100 pb-3">
                      <SectionTitle>นี่คือ SectionTitle สำหรับหัวข้อการ์ดหรือส่วนตาราง (20px)</SectionTitle>
                    </div>
                    <div>
                      <BodyText>นี่คือ BodyText สำหรับเนื้อหาทั่วไป ป้ายกำกับฟอร์ม หรือข้อมูลแถวตาราง (16px)</BodyText>
                    </div>
                  </div>
                }
                code={`import { PageTitle } from '@/components/data-display';

// 1. หัวข้อหลักของหน้าจอ (h1 - 24px)
<PageTitle>การจัดการสต็อกและคลังสินค้า</PageTitle>

// 2. หัวข้อแบ่งส่วนเนื้อหา / การ์ด (h2 - 20px)
<SectionTitle>ประวัติการโอนย้ายสินค้า</SectionTitle>

// 3. เนื้อหา หรือรายละเอียดข้อความทั่วไป (p - 16px)
<BodyText>กรุณาตรวจสอบจำนวนเครื่องยนต์ก่อนกดยืนยันการรับ...</BodyText>`}
              />
            </div>
          </div>
        )}

        {/* TAB 2: Navigation Components */}
        {activeTab === 'navigation' && (
          <div className="grid grid-cols-1 gap-8 animate-fadeIn">
            {/* SubNavbar (New Unified Component) */}
            <CodePlayground
              title="SubNavbar (แถบเมนูหัวกลุ่มระบบย่อยแบบเชื่อมชิ้น)"
              filePath="src/components/SubNavbar.tsx"
              description="คอมโพเนนต์นำทางย่อยรูปแบบใหม่ล่าสุดที่รวมฝั่งซ้ายสีดำ (คงที่ไม่มีการยืดหด) และฝั่งขวาที่เป็นรายการแท็บสีขาวเข้าเป็นแคปซูลเดียวอย่างไร้รอยต่อ"
              preview={
                <div className="w-full">
                  <SubNavbar
                    items={mockNavbarItems}
                    activeId="tab1"
                    title="ระบบจัดการสต็อก"
                  />
                </div>
              }
              code={`
import { TbBuildingWarehouse, TbCurrencyBaht, TbArrowsTransferDown } from 'react-icons/tb';

const menuItems = [
  { id: 'tab1', label: 'รับสินค้าเข้าสต็อก', icon: TbBuildingWarehouse, path: '#' },
  { id: 'tab2', label: 'บันทึกต้นทุนสินค้ารับ', icon: TbCurrencyBaht, path: '#' },
  { id: 'tab3', label: 'การโอนย้ายสต็อก', icon: TbArrowsTransferDown, path: '#' }
];

return (
  <SubNavbar
    items={menuItems}
    activeId="tab1"
    title="ระบบจัดการสต็อก" // ข้อความคงที่ด้านซ้าย ไม่มีการยืดหดย่อขยายขณะเปลี่ยนแท็บ
  />
);`}
            />

            {/* LineTabs */}
            <CodePlayground
              title="LineTabs (แถบเมนูชนิดเส้นขีดล่าง)"
              filePath="src/components/navigation/LineTabs.tsx"
              description="แถบเมนูย่อยสำหรับการสลับมุมมองหรือขั้นตอนการกรอกฟอร์ม มาพร้อมขีดล่างสีส้มและรองรับการแสดงตัวเลขกำกับ (Badge)"
              preview={
                <div className="w-full bg-gray-50/50 p-4 rounded-xl relative overflow-hidden">
                  <LineTabs
                    activeTab={activeLineTab}
                    onChange={setActiveLineTab}
                    tabs={[
                      { id: 'receive', label: 'ข้อมูลบิลรับสินค้า', icon: TbBuildingWarehouse },
                      { id: 'vehicles', label: 'รายการเลขตัวถังมวลรถ', icon: TbFileDescription, badge: 5 },
                    ]}
                  />
                </div>
              }
              code={`
import { LineTabs } from '@/components/navigation';
import { TbBuildingWarehouse, TbFileDescription } from 'react-icons/tb';

const [activeTab, setActiveTab] = useState('receive');

<LineTabs
  activeTab={activeTab}
  onChange={setActiveTab}
  tabs={[
    { id: 'receive', label: 'ข้อมูลบิลรับสินค้า', icon: TbBuildingWarehouse },
    { id: 'vehicles', label: 'รายการเลขตัวถังมวลรถ', icon: TbFileDescription, badge: 5 },
  ]}
/>`}
            />

            {/* StickyFormHeader */}
            <CodePlayground
              title="StickyFormHeader (แถบยึดตำแหน่งเพื่อควบคุมการทำรายการ)"
              filePath="src/components/StickyFormHeader.tsx"
              description="ใช้สำหรับการทำหน้าจอบันทึกข้อมูลแบบฟอร์ม เพื่อแสดงหัวข้อฟอร์มแบบตรึงติดขอบบน พร้อมปุ่ม ย้อนกลับ / บันทึกข้อมูล / เริ่มรายการใหม่"
              preview={
                <div className="w-full bg-gray-50/50 p-4 rounded-xl relative">
                  <StickyFormHeader
                    title="ฟอร์มบันทึกรายการโอนย้ายรถยนต์"
                    icon={TbTools}
                    onBack={() => Alert.info('กดย้อนกลับ', 'ระบบพร้อมย้อนกลับไปหน้าก่อนหน้า')}
                    recorderName="คุณ ณัฐภัทร ใจกว้าง"
                    recordDate="19/05/2026 16:24"
                    onSave={() => Alert.success('บันทึกสำเร็จ', 'บันทึกเอกสารเรียบร้อยแล้ว')}
                    onNew={() => Alert.info('สร้างฟอร์มใหม่', 'เปิดฟอร์มเปล่ากรอกข้อมูลใหม่')}
                  />
                </div>
              }
              code={`
import { TbTools } from 'react-icons/tb';

<StickyFormHeader
  title="ฟอร์มบันทึกรายการโอนย้ายรถยนต์"
  icon={TbTools}
  recorderName="คุณ ณัฐภัทร ใจกว้าง"
  recordDate="19/05/2026 16:24"
  onSave={handleSave}
  onNew={handleReset}
  onBack={handleGoBack}
/>`}
            />

            {/* Speed Dial */}
            <CodePlayground
              title="ActionSpeedDial (เมนูลอยอเนกประสงค์)"
              filePath="src/components/ActionSpeedDial.tsx"
              description="ปุ่มควบคุมลอยตัวแบบยุบขยายได้ ติดตั้งถาวรด้านล่างซ้ายของหน้าจอ เพื่อจัดการควบคุมการพิมพ์ ใบส่งของ / ใบสั่งซ่อม / ใบเสร็จ หรือการนำเข้าไฟล์"
              preview={
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-left flex items-center gap-3 w-full">
                  <div className="w-10 h-10 rounded-lg bg-primary-500 text-white flex items-center justify-center font-bold shadow-md shadow-primary-200">
                    <TbGridDots size={20} />
                  </div>
                  <div>
                    <BodyText className="text-gray-800 font-medium text-xs">ActionSpeedDial ปุ่มลอยตัว</BodyText>
                    <BodyText className="text-gray-400 text-[10px] font-medium">มองหาปุ่มกลมสีส้มลอยตัวด้านล่างซ้ายมือของหน้าจอเพื่อเริ่มกดทดสอบใช้งาน</BodyText>
                  </div>
                </div>
              }
              code={`

// เมื่อติดตั้งแล้วจะลอยขึ้นมุมล่างซ้ายโดยอัตโนมัติ
<ActionSpeedDial
  actions={['print_form', 'receipt', 'export_excel']}
  onAction={(actionId) => handlePrintOrExport(actionId)}
  onNew={() => handleOpenNewForm()}
  onImport={() => handleExcelImport()}
/>`}
            />
          </div>
        )}

        {/* TAB 3: Data & Cards */}
        {activeTab === 'data' && (
          <div className="grid grid-cols-1 gap-8 animate-fadeIn">

            {/* SummaryCards Showcase */}
            <CodePlayground
              title="SummaryCard (การ์ดสรุปจำนวนตัวเลขและเมตริก)"
              filePath="src/components/SummaryCard.tsx"
              description="การ์ดแนวใหม่ที่ปรับปรุงตามระบบ V4 ล่าสุด โดยถอดกรอบสี่เหลี่ยมด้านนอกออก เพื่อความสะอาดตา คลีน และใช้โทนหลังขาวล้วนทั้งหมด เสริมด้วยแถบสีข้างขอบซ้ายเพื่อความชัดเจน"
              preview={
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                  <SummaryCard
                    icon={TbMotorbike}
                    label="จำนวนรถใหม่พร้อมจำหน่ายทั้งหมด"
                    value={activeSummaryValue}
                    unit="คัน"
                    color={activeSummaryColor}
                    isActive={true}
                  />
                  <SummaryCard
                    icon={TbTools}
                    label="รายการส่งตรวจซ่อมและบำรุงรักษา"
                    value="12 / 20"
                    unit="รายการ"
                    color="emerald"
                    isActive={false}
                  />
                </div>
              }
              code={`import { SummaryCard } from '@/components/data-display';
import { TbMotorbike, TbTools } from 'react-icons/tb';

// 1. การ์ดแสดงผลสถานะหลัก Active
<SummaryCard
  icon={TbMotorbike}
  label="จำนวนรถใหม่พร้อมจำหน่ายทั้งหมด"
  value={45}
  unit="คัน"
  color="orange"
  isActive={true}
/>

// 2. การ์ดแสดงผลสถานะ Inactive เพื่อความคลีนสะอาดตา
<SummaryCard
  icon={TbTools}
  label="รายการส่งตรวจซ่อมและบำรุงรักษา"
  value="12"
  unit="รายการ"
  color="emerald"
  isActive={false}
  onClick={() => handleFilter('repair')}
/>`}
            />

            {/* DashboardMainTable Showcase */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary-50 text-primary-500 rounded-lg">
                    <TbTable size={20} />
                  </div>
                  <div>
                    <SectionTitle>DashboardMainTable (ตารางแสดงข้อมูลหลัก)</SectionTitle>
                    <div className="mt-1 flex items-center gap-1.5 bg-gray-100/60 border border-gray-200/50 rounded-lg px-2.5 py-1 w-fit">
                      <BodyText as="span" className="text-[9px] font-medium text-gray-400 uppercase tracking-wider select-none">File Path:</BodyText>
                      <code className="text-[10px] font-mono font-semibold text-gray-600 bg-white/80 border border-gray-200/30 px-1.5 py-0.5 rounded shadow-sm select-all">src/components/DashboardMainTable.tsx</code>
                    </div>
                    <BodyText className="text-gray-400 font-medium text-xs mt-1.5 leading-relaxed">
                      ระบบตารางหัวทึบสีดำขอบส้ม McLaren ที่รวมระบบความสูงปุ่มเครื่องมือแบบสมบูรณ์ h-10 และบิวท์อินระบบเลือกช่วงวันที่
                    </BodyText>
                  </div>
                </div>

                <button
                  onClick={simulateLoading}
                  className="h-10 px-4 border border-primary-200 rounded-xl bg-primary-50 hover:bg-primary-100 text-xs font-bold text-primary-600 flex items-center gap-2 transition-all shadow-sm"
                >
                  <TbLoader className={tableLoading ? 'animate-spin' : ''} size={14} />
                  <BodyText as="span">จำลองการดาวน์โหลดข้อมูล</BodyText>
                </button>
              </div>

              <div className="border border-gray-100 rounded-xl overflow-hidden shadow-sm">
                <DashboardMainTable
                  title="รายงานการรับสินค้า"
                  subtitle="Total: 0 Receipts | 0 Vehicles"
                  icon={TbMotorbike}
                  loading={tableLoading}
                  columns={tableColumns}
                  data={tableData}
                  headerActions={
                    <>
                      <InquiryButton
                        title="ค้นหาข้อมูล"
                        columns={lookupColumns}
                        data={lookupData}
                        onSelect={(row) => Alert.info('เลือกแล้ว', `ข้อมูล: ${row.code}`)}
                      />
                      <SearchBar
                        value={plainInputValue}
                        onChange={(val) => setPlainInputValue(val)}
                        placeholder="ค้นหาเลขรับ, เลขเครื่อง..."
                        width="w-64"
                      />
                    </>
                  }
                  dateFilter={{
                    value: dateFilterVal,
                    onChange: setDateFilterVal,
                    label: 'กรองช่วงเวลาบันทึก',
                  }}
                  onRowClick={(row) => Alert.info(`รายละเอียด`, `คุณกดแถวข้อมูล: ${row.docNo}`)}
                  pagination={{
                    currentPage: 1,
                    totalItems: 5,
                    pageSize: 10,
                    onPageChange: (p) => console.log('Page:', p),
                    onPageSizeChange: (s) => console.log('Page Size:', s),
                  }}
                />
              </div>

              <CodePlayground
                title="ตัวอย่างสคริปต์การรวมตาราง V4 JSX"
                filePath="src/components/DashboardMainTable.tsx"
                description="มาตรฐานการจัดเตรียมอาเรย์หัวคอลัมน์ตารางและเรียกส่งคอมโพเนนต์ DashboardMainTable ร่วมกับเครื่องมือขวาบน"
                preview={
                  <div className="flex items-center gap-3 text-xs font-medium text-gray-500 bg-gray-50 p-3 rounded-lg w-full">
                    <TbInfoCircle className="text-primary-500" size={16} />
                    <BodyText as="span">สังเกตวิธีการใช้ฟอนต์ตัวเลขและจัดรูปแบบสถานะผ่าน prop render ในแต่ละคอลัมน์</BodyText>
                  </div>
                }
                code={`import { DashboardMainTable, StatusBadge } from '@/components/data-display';

import { TbMotorbike } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const columns = [
  { header: 'เลขที่เอกสาร', key: 'docNo', sortable: true },
  { header: 'วันที่บันทึก', key: 'date', sortable: true },
  { 
    header: 'สถานะ', 
    key: 'status', 
    align: 'center',
    render: (row) => <StatusBadge status={row.status} />
  }
];

return (
  <DashboardMainTable
    title="รายงานการรับสินค้า"
    icon={TbMotorbike}
    columns={columns}
    data={itemsData}
    headerActions={
      <>
        <InquiryButton
          title="ค้นหาข้อมูล"
          columns={columns}
          data={itemsData}
          onSelect={(row) => console.log(row)}
        />
        <SearchBar
          placeholder="ค้นหาเลขรับ, เลขเครื่อง..."
          onSearch={(val) => console.log(val)}
          className="w-64"
        />
      </>
    }
    dateFilter={{
      value: dateFilterVal,
      onChange: setDateFilterVal,
      label: 'กรองวันที่'
    }}
    pagination={{
      currentPage: 1,
      totalItems: 100,
      pageSize: 10,
      onPageChange: setPage
    }}
  />
);`}
              />
            </div>

            {/* FeatureCard Showcase */}
            <CodePlayground
              title="FeatureCard (ปุ่มเมนูหลักขนาดใหญ่)"
              filePath="src/components/data-display/FeatureCard.tsx"
              description="ปุ่มเข้าสู่ฟังก์ชันการทำงานหลัก เหมาะสำหรับวางบนหน้า Dashboard หรือหน้าแรกของแต่ละ Module"
              preview={
                <div className="flex flex-wrap gap-4 items-center w-full max-w-2xl bg-gray-50 p-4 border border-gray-100 rounded-xl text-left">
                  <div className="w-64">
                    <FeatureCard 
                      variant="accent" 
                      icon={TbBuildingWarehouse} 
                      title="บันทึกรับรถเข้าสต็อก" 
                      description="ลงทะเบียนรับรถใหม่เข้าสู่ระบบ พร้อมจัดเก็บประวัติแยกตามดีลเลอร์" 
                      onClick={() => Alert.info('คลิก', 'เข้าสู่หน้ารับรถ')} 
                    />
                  </div>
                  <div className="w-64">
                    <FeatureCard 
                      variant="default" 
                      icon={TbInfoCircle} 
                      title="รายงานสรุป" 
                      description="ดูรายงานและสถิติภาพรวมทั้งหมด" 
                      onClick={() => Alert.info('คลิก', 'เข้าสู่หน้ารายงาน')} 
                    />
                  </div>
                </div>
              }
              code={`import { FeatureCard } from '@/components/data-display';
import { TbBuildingWarehouse } from 'react-icons/tb';

<FeatureCard 
  variant="accent" // 'accent' = สีส้ม, 'default' = สีขาว
  icon={TbBuildingWarehouse} 
  title="บันทึกรับรถเข้าสต็อก" 
  description="ลงทะเบียนรับรถใหม่เข้าสู่ระบบ พร้อมจัดเก็บประวัติแยกตามดีลเลอร์" 
  onClick={() => console.log("ไปหน้าบันทึก")} 
/>`}
            />

            {/* StatusBadges Showcase */}
            <CodePlayground
              title="StatusBadge (ป้ายแสดงผลสถานะกระบวนการ)"
              filePath="src/components/StatusBadge.tsx"
              description="ป้ายสถานะคุมโทนสีสุภาพ ถนอมสายตา และมีจุดสีนำร่องเพื่อดึงสายตาจุดที่จำเป็นอย่างละมุน"
              preview={
                <div className="space-y-4 text-left w-full">
                  <div className="flex flex-wrap gap-2 pb-2">
                    <StatusBadge status="pending" />
                    <StatusBadge status="completed" />
                    <StatusBadge status="approved" />
                    <StatusBadge status="cancelled" />
                    <StatusBadge status="draft" />
                    <StatusBadge status="inprogress" />
                  </div>

                  {/* Interactive status selector */}
                  <div className="p-3 bg-primary-50/20 border border-primary-100 rounded-xl flex items-center justify-between gap-3 text-xs flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <BodyText as="span" className="font-medium text-gray-500">เลือกแบบทดสอบ:</BodyText>
                      <select
                        value={activeBadgeStatus}
                        onChange={(e) => setActiveBadgeStatus(e.target.value)}
                        className="px-2 py-1 bg-white border border-gray-200 rounded-lg font-normal text-gray-700 outline-none"
                      >
                        <option value="pending">pending (รอตรวจรับ)</option>
                        <option value="completed">completed (ยืนยันรับเข้า)</option>
                        <option value="approved">approved (อนุมัติผ่าน)</option>
                        <option value="cancelled">cancelled (ยกเลิกบิล)</option>
                        <option value="draft">draft (บันทึกร่าง)</option>
                        <option value="inprogress">inprogress (ระหว่างย้าย)</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2 bg-white px-3 py-1 border border-gray-100 rounded-lg">
                      <BodyText as="span" className="text-gray-400">ผลงาน:</BodyText>
                      <StatusBadge status={activeBadgeStatus} showDot size="md" />
                    </div>
                  </div>
                </div>
              }
              code={`import { StatusBadge } from '@/components/data-display';

<StatusBadge status="pending" />   // สีเหลืองอำพัน รอดำเนินการ
<StatusBadge status="completed" /> // สีเขียวมรกต ยืนยันการรับเสร็จสิ้น
<StatusBadge status="approved" />  // สีฟ้าคราม ผ่านอนุมัติเอกสาร
<StatusBadge status="cancelled" /> // สีแดงอิฐ ยกเลิกรายการใบงาน
<StatusBadge status="draft" />     // สีเทาเมฆ รายการแบบร่างชั่วคราว`}
            />
          </div>
        )}

        {/* TAB 4: Inputs & Loaders */}
        {activeTab === 'inputs' && (
          <div className="grid grid-cols-1 gap-8 animate-fadeIn">
            {/* InputField Standard */}
            <CodePlayground
              title="InputField (ช่องกรอกข้อมูลมาตรฐาน V4)"
              filePath="src/components/InputField.tsx"
              description="ช่องกรอกข้อมูลเดี่ยวที่รองรับระบบป้ายกำกับ (Label) ดอกจันแดง ช่องกรอกปิดใช้งาน และแจ้งเตือนความผิดพลาด (Validation Error) สไตล์ V4 สะอาดตาสวยงาม"
              preview={
                <div className="space-y-4 text-left w-full max-w-[400px]">
                  <InputField
                    label="ชื่อคลังสินค้า"
                    placeholder="ระบุชื่อหรือรหัสคลังสินค้า เช่น คลัง A..."
                    value={plainInputValue}
                    onChange={(e) => {
                      setPlainInputValue(e.target.value);
                      if (e.target.value.trim().length > 10) {
                        setPlainInputError('ระบุยาวเกิน 10 ตัวอักษร');
                      } else {
                        setPlainInputError('');
                      }
                    }}
                    error={plainInputError}
                    required
                  />

                  <InputField
                    label="คลังสินค้า (ระบุแบบปิดใช้งาน)"
                    placeholder="กำลังดึงข้อมูลสาขา..."
                    value="คลังสำนักงานใหญ่ (HQ)"
                    disabled
                  />
                </div>
              }
              code={`

// 1. ช่องกรอกข้อมูลปกติพร้อมระบบ Validation
const [warehouseName, setWarehouseName] = useState('');
const [error, setError] = useState('');

<InputField
  label="ชื่อคลังสินค้า"
  placeholder="ระบุชื่อคลังสินค้า..."
  value={warehouseName}
  onChange={(e) => setWarehouseName(e.target.value)}
  error={error}
  required
/>

// 2. ช่องกรอกข้อมูลปิดใช้งาน (Disabled Input)
<InputField
  label="คลังสินค้าคงคลัง"
  value="คลังสำนักงานใหญ่ (HQ)"
  disabled
/>`}
            />

            {/* DatePicker Showcase */}
            <CodePlayground
              title="DatePicker (ปฏิทินเลือกวันที่)"
              filePath="src/components/forms/DatePicker.tsx"
              description="ปฏิทินเลือกวันที่แบบ Custom รองรับการเลือกปี พ.ศ. พร้อมระบบเปลี่ยนเดือน/ปี แบบครบวงจร ดีไซน์สวยงามขอบส้มเข้าชุด"
              preview={
                <div className="space-y-4 text-left w-full max-w-[400px]">
                  <DatePicker
                    label="วันที่ขาย / รับสินค้า"
                    value={datePickerValue}
                    onChange={(val) => setDatePickerValue(val)}
                    required
                  />
                  {datePickerValue && (
                    <div className="p-3 bg-gray-50 border border-gray-100 rounded-xl text-center">
                      <BodyText className="text-[11px] font-medium text-gray-500">
                        ค่าที่ส่งไป API (YYYY-MM-DD): <BodyText as="span" className="text-primary-500 font-extrabold">{datePickerValue}</BodyText>
                      </BodyText>
                    </div>
                  )}
                </div>
              }
              code={`
import { useState } from 'react';
import { DatePicker } from '@/components/forms';

const [date, setDate] = useState('');

<DatePicker
  label="วันที่ขาย / รับสินค้า"
  value={date}
  onChange={(val) => setDate(val)}
  required
/>`}
            />

            {/* SegmentedControl Showcase */}
            <CodePlayground
              title="SegmentedControl (ตัวเลือกแบบจุดวงกลม Radio Button V4)"
              filePath="src/components/SegmentedControl.tsx"
              description="ตัวเลือกแบบจุดวงกลม (Radio) สไตล์พรีเมียม เข้ากับธีมหลักของระบบ รองรับทั้งแนวนอนและแนวตั้ง"
              preview={
                <div className="space-y-6 text-left w-full max-w-[500px]">
                  {/* แบบแนวนอน (Default) */}
                  <SegmentedControl
                    label="ประเภทรถจักรยานยนต์ (แนวนอน - Horizontal)"
                    value={segmentedValue}
                    onChange={(val) => setSegmentedValue(val)}
                    options={[
                      { label: 'รถใหม่', value: 'new' },
                      { label: 'รถมือสอง', value: 'used' },
                    ]}
                  />

                  {/* แบบแนวตั้ง (Vertical) */}
                  <div className="p-6 bg-white border border-gray-100 rounded-xl">
                    <SegmentedControl
                      label="วิธีคำนวณส่วนลดตัดสด (แนวตั้ง - Vertical)"
                      layout="vertical"
                      value={segmentedVerticalValue}
                      onChange={(val) => setSegmentedVerticalValue(val)}
                      options={[
                        { label: 'จาก % ส่วนลดของยอดคงเหลือ (สคบ)', value: 'method1' },
                        { label: 'จาก % ส่วนลดของยอดผ่อนทั้งหมด (วิธีเดิม)', value: 'method2' },
                        { label: 'จาก % ส่วนลดต่อเดือน (HP DOS)', value: 'method3' },
                      ]}
                    />
                  </div>
                </div>
              }
              code={`
import { useState } from 'react';
import { SegmentedControl } from '@/components/forms';

const [carType, setCarType] = useState('new');
const [calcMethod, setCalcMethod] = useState('method1');

// แนวนอน (ค่าเริ่มต้น)
<SegmentedControl
  label="ประเภทรถจักรยานยนต์"
  value={carType}
  onChange={(val) => setCarType(val)}
  options={[
    { label: 'รถใหม่', value: 'new' },
    { label: 'รถมือสอง', value: 'used' },
  ]}
/>

// แนวตั้ง
<SegmentedControl
  label="วิธีคำนวณส่วนลดตัดสด"
  layout="vertical"
  value={calcMethod}
  onChange={(val) => setCalcMethod(val)}
  options={[
    { label: 'จาก % ส่วนลดของยอดคงเหลือ (สคบ)', value: 'method1' },
    { label: 'จาก % ส่วนลดของยอดผ่อนทั้งหมด (วิธีเดิม)', value: 'method2' },
    { label: 'จาก % ส่วนลดต่อเดือน (HP DOS)', value: 'method3' },
  ]}
/>`}
            />

            {/* Lookup Modal & Lookup Field */}
            <CodePlayground
              title="Lookup Search System (ระบบเลือกและบันทึกข้อมูลสัมพันธ์)"
              filePath="src/components/LookupField.tsx & src/components/LookupModal.tsx"
              description="ช่องบันทึกรหัสข้อมูลที่เชื่อมโยงกับหน้าจอเลือกรายการป๊อปอัพ ค้นหาข้อมูลอย่างมีประสิทธิภาพ"
              preview={
                <div className="space-y-4 text-left w-full">
                  <div className="max-w-[400px]">
                    <LookupField
                      label="เลือกรหัสสินค้าและรุ่นรถจักรยานยนต์"
                      placeholder="คลิกปุ่มค้นหาปลายทางเพื่อดึงรายการ..."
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
                      ล้างข้อมูลผลิตภัณฑ์ที่เลือกไว้
                    </button>
                  )}

                  <LookupModal
                    open={isLookupOpen}
                    title="เลือกบัญชีข้อมูลรถจักรยานยนต์"
                    columns={lookupColumns}
                    data={lookupData}
                    onSelect={handleLookupSelect}
                    onClose={() => setIsLookupOpen(false)}
                    selectedRowId={lookupValue ? 1 : null}
                  />
                </div>
              }
              code={`import { useState } from 'react';

const [openLookup, setOpenLookup] = useState(false);
const [carCode, setCarCode] = useState('');

const columns = [
  { key: 'code', label: 'รหัสสินค้า', width: '30%' },
  { key: 'name', label: 'ชื่อรุ่นและรายละเอียด', width: '70%' }
];

return (
  <>
    <LookupField
      label="เลือกรุ่นรถเพื่อลงบันทึก"
      value={carCode}
      onClick={() => setOpenLookup(true)}
      required
    />

    <LookupModal
      open={openLookup}
      title="ค้นหารายการยานพาหนะ"
      columns={columns}
      data={carsData}
      onSelect={(row) => setCarCode(row.code + ' - ' + row.name)}
      onClose={() => setOpenLookup(false)}
    />
  </>
);`}
            />

            {/* Button Showcase */}
            <CodePlayground
              title="Button (ปุ่มกดอเนกประสงค์)"
              filePath="src/components/Button.tsx"
              description="ปุ่มกดมาตรฐานที่รวมทุก Variant ที่จำเป็น (Primary, Secondary, Success, Outline, Danger) รองรับ Icon และขนาดมาตรฐาน md เท่ากันหมด"
              preview={
                <div className="space-y-4 text-left w-full">
                  <div className="flex flex-wrap gap-4 items-center p-4 bg-gray-50 border border-gray-100 rounded-xl">
                    <Button variant="success" icon={TbArrowsTransferDown}>นำเข้าข้อมูล EXCEL</Button>
                    <Button variant="secondary" icon={TbInfoCircle}>เริ่มรายการใหม่</Button>
                    <Button variant="primary" icon={TbCheck}>บันทึกงานซ่อม</Button>
                  </div>
                  <div className="flex flex-wrap gap-4 items-center mt-2">
                     <Button variant="outline">ปุ่มทั่วไป (Outline)</Button>
                     <Button variant="danger">ยกเลิก (Danger)</Button>
                     <Button variant="dark">สีดำ (Dark)</Button>
                  </div>
                </div>
              }
              code={`
import { TbUpload, TbPlus, TbDeviceFloppy } from 'react-icons/tb';

// 1. ปุ่มสีเขียว
<Button variant="success" icon={TbUpload}>
  นำเข้าข้อมูล EXCEL
</Button>

// 2. ปุ่มสีดำ
<Button variant="secondary" icon={TbPlus}>
  เริ่มรายการใหม่
</Button>

// 3. ปุ่มสีส้ม
<Button variant="primary" icon={TbDeviceFloppy}>
  บันทึกงานซ่อม
</Button>

// 4. ปุ่มสีดำล้วน (Hover เป็นส้ม)
<Button variant="dark">
  พิมพ์เอกสาร
</Button>`}
            />

            {/* EmptyState Showcase */}
            <CodePlayground
              title="EmptyState (กรณียังไม่มีรายการข้อมูล)"
              filePath="src/components/EmptyState.tsx"
              description="ส่วนจัดแสดงกล่องบอกสถานะไม่มีแถวข้อมูล (ว่างเปล่า) สไตล์สีส้มที่ชัดเจนและสง่างาม"
              preview={
                <div className="border border-gray-100 rounded-xl overflow-hidden bg-white p-4 w-full">
                  <EmptyState
                    onAction={() => Alert.info('สร้างข้อมูลใหม่', 'พร้อมกรอกข้อมูลฟอร์ม')}
                    description="ขณะนี้ไม่มีใบรับรถยนต์ในสต็อกค้างอยู่ กรุณากดปุ่มสร้างใหม่เพื่อเริ่มต้นลงบันทึกใบสั่งงานคันแรก"
                  />
                </div>
              }
              code={`

<EmptyState
  description="ขณะนี้ไม่มีข้อมูลสินค้าในสต็อกค้างอยู่ กรุณากดสร้างใหม่เพื่อเริ่มกรอก..."
  onAction={handleCreateNewItem}
/>`}
            />

            {/* Skeletons Showcase */}
            <CodePlayground
              title="Skeleton & TableSkeleton (โครงร่างลวงตาขณะดาวน์โหลด)"
              filePath="src/components/LoadingSkeleton.tsx"
              description="เครื่องมือจำลองรูปร่างเนื้อหาจาง ๆ ที่กะพริบเพื่อลดความอึดอัดของผู้ใช้งานระหว่างส่งคำขอดึงไฟล์ผ่านระบบหลังบ้าน"
              preview={
                <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4 text-left w-full">
                  <div className="flex items-center gap-3">
                    <Skeleton className="w-10 h-10 rounded-lg" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-3.5 w-1/4" />
                      <Skeleton className="h-2.5 w-1/3" />
                    </div>
                  </div>
                  <div className="border-t border-gray-50 pt-3">
                    <TableSkeleton rows={2} cols={3} />
                  </div>
                </div>
              }
              code={`

// 1. โครงเปล่าป้ายกลมหรือกล่องรูป
<Skeleton className="w-10 h-10 rounded-lg" />
<Skeleton className="h-4 w-1/4" />

// 2. โครงตารางข้อมูลจำลอง
<TableSkeleton rows={3} cols={5} />`}
            />
          </div>
        )}

        {/* TAB 5: Central Form Layout Components */}
        {activeTab === 'layouts' && (
          <div className="space-y-8 animate-fadeIn text-left">
            <section className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                <div className="p-2.5 bg-primary-50 text-primary-500 rounded-lg border border-primary-100">
                  <TbGridDots size={20} />
                </div>
                <div>
                  <SectionTitle>Form Layout System (ระบบโครงสร้างฟอร์ม V4)</SectionTitle>
                  <BodyText className="text-gray-400 font-medium text-xs mt-0.5">การจัดเรียงช่องข้อมูลในฟอร์มด้วยระบบ 3-Column Grid แบบพรีเมียมและสวยงามเป็นมาตรฐานขององค์กร</BodyText>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="p-4 bg-primary-50/30 border border-primary-100 rounded-xl space-y-2">
                  <BodyText as="span" className="text-xs font-medium text-primary-600 uppercase tracking-wider block">1. FormCard</BodyText>
                  <BodyText as="p" className="text-xs font-medium text-gray-500 leading-relaxed font-sans">การ์ดคอนเทนเนอร์หลัก สีขาวตัดขอบสีเทาอ่อนสุดคลีน มีการเว้นระยะขอบ (Padding) ที่เหมาะสม 10 หน่วย พร้อมรองรับชื่อฟอร์ม คำอธิบาย และปุ่มการกระทำมุมขวา</BodyText>
                </div>
                <div className="p-4 bg-primary-50/30 border border-primary-100 rounded-xl space-y-2">
                  <BodyText as="span" className="text-xs font-medium text-primary-600 uppercase tracking-wider block">2. FormSection</BodyText>
                  <BodyText as="p" className="text-xs font-medium text-gray-500 leading-relaxed font-sans">ตัวแบ่งหมวดหมู่ย่อยในฟอร์ม มีเส้นแบ่งแยกกลุ่มชัดเจน หัวข้อเป็นตัวพิมพ์ใหญ่กว้างดูพรีเมียม และควบคุม Grid ระบบคอลัมน์ได้อย่างยืดหยุ่น</BodyText>
                </div>
                <div className="p-4 bg-primary-50/30 border border-primary-100 rounded-xl space-y-2">
                  <BodyText as="span" className="text-xs font-medium text-primary-600 uppercase tracking-wider block">3. FormField</BodyText>
                  <BodyText as="p" className="text-xs font-medium text-gray-500 leading-relaxed font-sans">ส่วนครอบ Label ของช่องข้อมูล จัดวางข้อความกำกับ ตัวดอกจันแจ้งฟิลด์จำเป็น (*) และแสดงข้อความเตือนเมื่อกรอกข้อมูลผิดพลาดได้อย่างเป็นระบบ</BodyText>
                </div>
              </div>
            </section>

            {/* Live Interactive Form Layout Playground */}
            <CodePlayground
              title="Full Premium Form Layout (ตัวอย่างประกอบร่างฟอร์มจริง)"
              filePath="src/components/FormLayout.tsx"
              description="ตัวอย่างการผสมผสาน FormCard, FormSection, และ FormField เข้าด้วยกันเพื่อสร้างฟอร์ม 3 คอลัมน์พรีเมียม"
              preview={
                <div className="w-full text-left">
                  <FormCard
                    icon={TbMotorbike}
                    title="บันทึกข้อมูลรถจักรยานยนต์"
                    subtitle="กรอกรายละเอียดข้อมูลทางเทคนิคของตัวรถและการรับซื้อเข้าคลัง"
                    headerActions={
                      <button
                        type="button"
                        onClick={() => Alert.success('ดึงข้อมูลสำเร็จ', 'ระบบดึงประวัติรถต้นแบบเรียบร้อยแล้ว')}
                        className="px-4 py-2 bg-primary-500 text-white rounded-xl text-xs font-bold hover:bg-primary-600 transition-all shadow-sm active:scale-95"
                      >
                        ดึงข้อมูลต้นแบบ
                      </button>
                    }
                  >
                    {/* Section 1 */}
                    <FormSection title="รายละเอียดการรับเข้า" showDivider={false} cols={3}>
                      <FormField label="เลขคัสซีตัวรถ" required>
                        <input type="text" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-xs font-normal" placeholder="เช่น ML163-XXX..." />
                      </FormField>

                      <FormField label="ยี่ห้อรถยนต์/รถจักรยานยนต์">
                        <select className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-xs font-normal bg-white">
                          <option>Honda</option>
                          <option>Yamaha</option>
                          <option>Kawasaki</option>
                        </select>
                      </FormField>

                      <FormField label="ประเภทสต็อก">
                        <input type="text" className="w-full px-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 text-xs font-normal cursor-default select-none" value="สต็อกพร้อมจำหน่าย (Readonly)" readOnly />
                      </FormField>
                    </FormSection>

                    {/* Section 2 */}
                    <FormSection title="ข้อมูลเงื่อนไขและราคา" showDivider={true} cols={3}>
                      <FormField label="ราคาประเมินเบื้องต้น (บาท)">
                        <input type="number" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-xs font-normal" placeholder="0.00" />
                      </FormField>

                      <FormField label="อัตราภาษีมูลค่าเพิ่ม (%)">
                        <input type="number" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-xs font-normal" defaultValue={7} />
                      </FormField>

                      <FormField label="หมายเหตุสถานะการประมูล" error="⚠️ มีประวัติการเคลมแชสซีจากศูนย์บริการ">
                        <input type="text" className="w-full px-4 py-2.5 rounded-xl border border-rose-300 bg-rose-50/20 text-rose-900 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 outline-none transition-all text-xs font-normal" defaultValue="เคลมทำสีฝาครอบเครื่องยนต์ขวา" />
                      </FormField>

                      {/* ช่องพิเศษ Span 3 คอลัมน์ */}
                      <FormField label="รายละเอียดข้อเสนอเพิ่มเติม (ขยายกว้างเต็มหน้า)" colSpan={3}>
                        <textarea className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all text-xs font-normal h-20" placeholder="ระบุข้อตกลงหรือบันทึกภายในเพิ่มเติม..." />
                      </FormField>
                    </FormSection>
                  </FormCard>
                </div>
              }
              code={`
import { TbMotorbike } from 'react-icons/tb';

return (
  <FormCard
    icon={TbMotorbike}
    title="บันทึกข้อมูลรถจักรยานยนต์"
    subtitle="กรอกรายละเอียดข้อมูลทางเทคนิคของตัวรถและการรับซื้อเข้าคลัง"
    headerActions={
      <button className="px-4 py-2 bg-primary-500 text-white rounded-xl text-xs font-bold hover:bg-primary-600">
        ดึงข้อมูลต้นแบบ
      </button>
    }
  >
    {/* Section 1: กริต 3 คอลัมน์เริ่มต้น */}
    <FormSection title="รายละเอียดการรับเข้า" showDivider={false} cols={3}>
      <FormField label="เลขคัสซีตัวรถ" required>
        <input className="input-class" placeholder="เช่น ML163-XXX..." />
      </FormField>

      <FormField label="ยี่ห้อรถยนต์/รถจักรยานยนต์">
        <select className="select-class">
          <option>Honda</option>
          <option>Yamaha</option>
        </select>
      </FormField>

      <FormField label="ประเภทสต็อก">
        <input className="readonly-class" value="สต็อกพร้อมขาย" readOnly />
      </FormField>
    </FormSection>

    {/* Section 2: กริต 3 คอลัมน์พร้อมฟิลด์พิเศษเต็มหน้า */}
    <FormSection title="ข้อมูลเงื่อนไขและราคา" showDivider={true} cols={3}>
      <FormField label="ราคาประเมินเบื้องต้น (บาท)">
        <input type="number" className="input-class" placeholder="0.00" />
      </FormField>

      <FormField label="อัตราภาษีมูลค่าเพิ่ม (%)">
        <input type="number" className="input-class" defaultValue={7} />
      </FormField>

      <FormField label="หมายเหตุสถานะการประมูล" error="⚠️ มีประวัติการเคลมแชสซี">
        <input className="input-error-class" defaultValue="มีประวัติ..." />
      </FormField>

      {/* ช่องบันทึกยาวพิเศษ กางเต็มหน้า (colSpan={3}) */}
      <FormField label="รายละเอียดข้อเสนอเพิ่มเติม (ขยายกว้างเต็มหน้า)" colSpan={3}>
        <textarea className="textarea-class" placeholder="ระบุข้อตกลง..." />
      </FormField>
    </FormSection>
  </FormCard>
);`}
            />
          </div>
        )}

      </div>

      {/* ── INTERACTIVE SPEED DIAL (FLOATING ACTION) ── */}
      <ActionSpeedDial
        actions={['print_form', 'receipt', 'export_excel', 'tax_invoice', 'delivery_note']}
        onAction={(actionId) => Alert.info('เรียกใช้ Action', `เอกสารประเภท: ${actionId} ถูกสั่งประมวลผลแล้ว`)}
        onNew={() => Alert.info('สร้างเอกสารใหม่', 'ระบบเปิดช่องสร้างฟอร์มว่างเปล่าเรียบร้อยแล้ว')}
        onImport={() => Alert.info('นำเข้าเอกสาร', 'ระบบจำลองการประมวลผลนำเข้าไฟล์ excel')}
      />

      {/* ── SCROLL TO TOP FLOATING BUTTON ── */}
      <ScrollToTop />
    </div>
  );
};

export default StockDesignStandardV4;
