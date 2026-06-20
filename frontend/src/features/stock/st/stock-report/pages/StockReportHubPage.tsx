import { useState, useMemo } from 'react';
import {  useNavigate } from 'react-router-dom';
import { ScrollToTop, PageHeader, BodyText, DashboardMainTable } from '@/components';
import type { ColumnDefinition } from '@/components';
import { 
  TbBuildingWarehouse, 
  TbArrowsTransferDown, 
  TbArrowBackUp, 
  TbMapPin, 
  TbCurrencyBaht, 
  TbHistory, 
  TbTableExport, 
  TbChartBar,
  TbSearch,
  TbClipboardText,
  TbLayoutGrid,
  TbRefresh,
  TbActivity,
  TbFlame,
} from 'react-icons/tb';
import { getCategoryBadgeStyle } from '@/utils';
import { FaEye } from 'react-icons/fa6';

type ReportItem = {
  title: string;
  description: string;
  icon: React.ElementType;
  path: string;
  isExcel?: boolean;
  featured?: boolean;
  fieldsCount?: number;
  columns?: string[];
  parameters?: string[];
  estimatedTime?: string;
  primaryTable?: string;
};

type ReportCategory = {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  items: ReportItem[];
};

const reportCategories: ReportCategory[] = [
  {
    id: 'receive',
    categoryLabel: 'ระบบรับสินค้า',
    title: 'รายงานระบบรับสินค้า',
    subtitle: 'ประวัติการรับเข้าและตรวจสอบต้นทุน',
    description: 'รวมรายงานที่เกี่ยวกับการรับสินค้าเข้าสต็อก ทั้งในรูปแบบสรุปรายวัน รายงานต้นทุน และการส่งออกข้อมูลสำหรับงานบัญชี',
    icon: TbBuildingWarehouse,
    items: [
      {
        title: 'รายงานสรุปการรับสินค้า',
        description: 'ประวัติการรับสินค้าเข้าสต็อกและตรวจสอบยอดรับรวมแยกตามเจ้าหนี้',
        icon: TbBuildingWarehouse,
        path: '/stock/report/receive-summary',
        featured: true,
        fieldsCount: 8,
        columns: ['วันที่รับสินค้า', 'เลขที่ใบรับสินค้า', 'รหัสเจ้าหนี้', 'ชื่อเจ้าหนี้/ผู้จำหน่าย', 'จำนวนรถ (คัน)', 'ราคาทุนรวม', 'ภาษีมูลค่าเพิ่ม', 'ยอดเงินรวมสุทธิ'],
        parameters: ['ช่วงวันที่รับเข้า', 'คลังสินค้าหลัก', 'ชื่อเจ้าหนี้/ผู้จำหน่าย'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'st_stock_receive'
      },
      {
        title: 'รายงานรับสินค้า (ราคาทุน)',
        description: 'ตรวจสอบต้นทุนรวมและราคาแยกตามใบกำกับภาษีรถยนต์แต่ละคัน',
        icon: TbCurrencyBaht,
        path: '/stock/report/receive-cost',
        fieldsCount: 8,
        columns: ['เลขตัวถัง (VIN)', 'เลขเครื่องยนต์', 'ยี่ห้อรถยนต์', 'รุ่นรถยนต์', 'สีรถยนต์', 'ราคาทุนสินค้า', 'ภาษีซื้อ', 'ต้นทุนรวมสุทธิ'],
        parameters: ['ช่วงวันที่รับเข้า', 'ชื่อเจ้าหนี้/ผู้ขาย', 'เลขที่ตัวถังรถ', 'สถานที่เก็บรักษา'],
        estimatedTime: '< 2.0 วินาที',
        primaryTable: 'st_receive_vehicle'
      },
      {
        title: 'รายงานการรับสินค้า (Excel)',
        description: 'ส่งออกข้อมูลการรับสินค้าเข้าสต็อกทั้งหมดเป็นไฟล์ Excel',
        icon: TbTableExport,
        path: '/stock/report/receive-excel',
        isExcel: true,
        fieldsCount: 9,
        columns: ['เลขที่รับเข้า', 'วันที่รับสินค้า', 'รหัสเจ้าหนี้', 'ชื่อเจ้าหนี้', 'เลขตัวถัง', 'ยี่ห้อ/รุ่นย่อย', 'สีรถ', 'ราคาทุน', 'คลังสินค้า'],
        parameters: ['สถานที่เก็บสินค้า', 'ช่วงวันที่รับเข้า', 'ประเภทสินค้า', 'ยี่ห้อรถ', 'รุ่นรถ', 'สีรถ'],
        estimatedTime: '< 1.0 วินาที',
        primaryTable: 'st_stock_receive & st_vehicle'
      },
    ]
  },
  {
    id: 'inventory',
    categoryLabel: 'สินค้าคงเหลือ',
    title: 'รายงานระบบสินค้าคงเหลือ',
    subtitle: 'ยอดสต็อกปัจจุบันและสินค้าพร้อมขาย',
    description: 'ตรวจสอบจำนวนรถคงเหลือในคลังสินค้าแต่ละแห่ง แยกตามสถานะและประเภทสินค้า เพื่อการบริหารจัดการสต็อกที่แม่นยำ',
    icon: TbChartBar,
    items: [
      {
        title: 'รายงานสินค้าคงเหลือ',
        description: 'ยอดคงเหลือปัจจุบันแยกตามคลังและสถานะสินค้า พร้อมการคำนวณอายุสต็อก',
        icon: TbChartBar,
        path: '/stock/report/inventory',
        featured: true,
        fieldsCount: 7,
        columns: ['เลขตัวถัง (VIN)', 'ยี่ห้อ/รุ่น/แบบรถ', 'เฉดสีรถยนต์', 'คลังสินค้าปัจจุบัน', 'สถานะสินค้า', 'วันที่รับเข้าคลัง', 'อายุสต็อก (วัน)'],
        parameters: ['ข้อมูล ณ วันที่', 'คลังสินค้า/โชว์รูม', 'ยี่ห้อรถ', 'รุ่นย่อย', 'สีรถยนต์'],
        estimatedTime: '< 1.8 วินาที',
        primaryTable: 'st_vehicle_inventory'
      },
      {
        title: 'รายงานสินค้าคงเหลือ (Excel)',
        description: 'ส่งออกข้อมูลยอดคงเหลือปัจจุบันแยกตามคลังเป็นไฟล์ Excel',
        icon: TbTableExport,
        path: '/stock/report/inventory-excel',
        isExcel: true,
        fieldsCount: 9,
        columns: ['เลขตัวถัง (VIN)', 'รหัสรุ่นรถ', 'ยี่ห้อ/รายละเอียดรุ่น', 'เฉดสี', 'สถานที่เก็บ', 'สถานะสินค้า', 'วันที่รับเข้า', 'ราคาทุนสินค้า', 'อายุสต็อก (วัน)'],
        parameters: ['สถานที่เก็บสินค้า', 'ข้อมูล ณ วันที่', 'ประเภทสินค้า', 'ยี่ห้อรถ', 'รุ่นรถ', 'เฉดสีรถ'],
        estimatedTime: '< 1.2 วินาที',
        primaryTable: 'st_vehicle_inventory'
      },
    ]
  },
  {
    id: 'transfer',
    categoryLabel: 'การโอนย้ายคลัง',
    title: 'รายงานระบบการโอนย้าย',
    subtitle: 'ประวัติการโอนสินค้าและรายการระหว่างทาง',
    description: 'ติดตามการเคลื่อนย้ายสินค้าระหว่างสาขาและคลังสินค้า รวมถึงตรวจสอบสถานะรถที่อยู่ระหว่างการขนส่ง',
    icon: TbArrowsTransferDown,
    items: [
      {
        title: 'รายงานการโอนย้ายสินค้าออกจากสาขา',
        description: 'ตรวจสอบการโอนย้ายรถและอุปกรณ์ไปยังสาขาหรือคลังอื่น',
        icon: TbArrowBackUp,
        path: '/stock/report/receive-transfer',
        fieldsCount: 8,
        columns: ['เลขที่เอกสารโอน', 'วันที่ทำรายการ', 'สาขาต้นทาง', 'สาขาปลายทาง', 'เลขตัวถังรถ', 'ยี่ห้อ/รุ่น', 'สถานะรับโอน', 'วันที่ตอบรับ'],
        parameters: ['วันที่ทำรายการโอน', 'สาขาต้นทาง', 'สาขาปลายทาง', 'สถานะการรับโอน'],
        estimatedTime: '< 2.2 วินาที',
        primaryTable: 'st_transfer_out'
      },
      {
        title: 'รายงานการโอนย้ายระหว่างคลัง',
        description: 'ประวัติการโอนสินค้าคลัง-คลังภายในหน่วยงานและสาขาเดียวกัน',
        icon: TbArrowsTransferDown,
        path: '/stock/report/transfer-warehouse',
        fieldsCount: 7,
        columns: ['เลขที่ใบโอนคลัง', 'วันที่โอนย้าย', 'คลังต้นทาง', 'คลังปลายทาง', 'เลขตัวถังรถ', 'รุ่นรถ/สีรถ', 'ผู้โอน/ผู้ทำรายการ'],
        parameters: ['ช่วงวันที่โอนย้าย', 'คลังสินค้าต้นทาง', 'คลังสินค้าปลายทาง', 'ค้นหาเลขตัวถังรถ'],
        estimatedTime: '< 1.9 วินาที',
        primaryTable: 'st_warehouse_transfer'
      },
      {
        title: 'รายงานสินค้าระหว่างทาง',
        description: 'รายการรถที่กำลังโอนย้ายและยังไม่ได้รับเข้าคลังปลายทาง (In-Transit)',
        icon: TbMapPin,
        path: '/stock/report/in-transit',
        featured: true,
        fieldsCount: 7,
        columns: ['เลขที่ใบโอนย้าย', 'วันที่ส่งออก', 'คลังต้นทาง', 'คลังปลายทางเป้าหมาย', 'เลขตัวถังรถ', 'รุ่นรถ/สีรถ', 'จำนวนวันระหว่างทาง'],
        parameters: ['ข้อมูล ณ วันที่', 'คลังสินค้าต้นทาง', 'คลังสินค้าปลายทาง'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'st_transfer_in_transit'
      },
      {
        title: 'รายงานการโอนย้ายตามเลขตัวถัง',
        description: 'ตรวจสอบเส้นทางประวัติการโอนย้ายรถแยกรายคันตามเลขตัวถัง (VIN)',
        icon: TbHistory,
        path: '/stock/report/transfer-chassis',
        fieldsCount: 7,
        columns: ['ลำดับเคลื่อนย้าย', 'เลขที่ใบโอน/รับ', 'วันที่เกิดรายการ', 'ประเภทความเคลื่อนไหว', 'คลังต้นทาง', 'คลังปลายทาง', 'ผู้บันทึกข้อมูล'],
        parameters: ['ค้นหาเลขตัวถัง (VIN) (ค้นหาประวัติรายคัน)'],
        estimatedTime: '< 0.8 วินาที',
        primaryTable: 'st_chassis_history'
      },
      {
        title: 'รายงานโอนย้ายรถ (Excel)',
        description: 'ส่งออกข้อมูลประวัติการโอนย้ายทั้งหมดเป็นไฟล์ Excel',
        icon: TbTableExport,
        path: '/stock/report/transfer-excel',
        isExcel: true,
        fieldsCount: 10,
        columns: ['เลขตัวถัง', 'เลขที่ใบโอน', 'วันที่โอน', 'คลังต้นทาง', 'คลังปลายทาง', 'ยี่ห้อ', 'รุ่นย่อย', 'สีรถ', 'ผู้ทำรายการ', 'สถานะรับโอน'],
        parameters: ['ช่วงวันที่โอนย้าย', 'สาขา/คลังต้นทาง', 'สาขา/คลังปลายทาง'],
        estimatedTime: '< 1.0 วินาที',
        primaryTable: 'st_warehouse_transfer'
      },
    ]
  },
  {
    id: 'audit',
    categoryLabel: 'การยกเลิก/ตรวจสอบ',
    title: 'ระบบตรวจสอบและประวัติ',
    subtitle: 'ประวัติการทำรายการและล็อกการยกเลิก',
    description: 'รวบรวมข้อมูลสำหรับการตรวจสอบความถูกต้องของรายการในระบบสต็อก รวมถึงประวัติการยกเลิกเอกสารต่างๆ',
    icon: TbClipboardText,
    items: [
      {
        title: 'รายงานการยกเลิกเอกสารสต็อก',
        description: 'ตรวจสอบประวัติและเหตุผลการยกเลิกเอกสารรับเข้าและโอนย้ายทั้งหมด',
        icon: TbHistory,
        path: '/stock/report/cancel-log',
        fieldsCount: 7,
        columns: ['เลขที่เอกสาร', 'ประเภทเอกสาร', 'วันที่ยกเลิกรายการ', 'ผู้ยกเลิกรายการ', 'เหตุผลการยกเลิก', 'เลขตัวถังรถ', 'รายละเอียดรุ่น/สี'],
        parameters: ['ช่วงวันที่ยกเลิก', 'ประเภทเอกสาร', 'รหัสผู้บันทึกรายการ'],
        estimatedTime: '< 1.3 วินาที',
        primaryTable: 'st_audit_cancel_log'
      }
    ]
  }
];

const StockReportHubPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showOnlyExcel, setShowOnlyExcel] = useState<boolean>(false);
  const [showOnlyFeatured, setShowOnlyFeatured] = useState<boolean>(false);

  // Flattened reports
  const allReports = useMemo(() => {
    return reportCategories.flatMap(category => 
      category.items.map(item => ({
        ...item,
        id: item.path, // Use path as unique id to satisfy ERP table constraint
        categoryId: category.id,
        categoryLabel: category.categoryLabel
      }))
    );
  }, []);

  // Filtered reports logic
  const filteredReports = useMemo(() => {
    return allReports.filter(report => {
      const matchesTab = activeTab === 'all' || report.categoryId === activeTab;
      const matchesExcel = !showOnlyExcel || report.isExcel;
      const matchesFeatured = !showOnlyFeatured || report.featured;
      const matchesSearch = searchQuery === '' || 
        report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesExcel && matchesFeatured && matchesSearch;
    });
  }, [allReports, activeTab, searchQuery, showOnlyExcel, showOnlyFeatured]);

  const featuredReportsCount = allReports.filter(r => r.featured).length;
  const totalReportsCount = allReports.length;
  const excelReportsCount = allReports.filter(r => r.isExcel).length;

  const handleResetFilters = () => {
    setActiveTab('all');
    setSearchQuery('');
    setShowOnlyExcel(false);
    setShowOnlyFeatured(false);
  };

  const handleReportClick = (report: typeof allReports[0]) => {
    navigate(report.path);
  };

  const columns: ColumnDefinition<typeof filteredReports[0]>[] = [
    {
      header: "ลำดับ",
      align: "center",
      width: "60px",
      render: (_, idx) => <span className="font-mono text-slate-400">{idx + 1}</span>
    },
    {
      header: "ระบบหลัก",
      align: "left",
      width: "180px",
      render: (report) => {
        const ItemIcon = report.icon;
        return (
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-[10px] font-semibold uppercase tracking-wider ${getCategoryBadgeStyle(report.categoryId)}`}>
            <ItemIcon size={12} />
            {report.categoryLabel}
          </span>
        );
      }
    },
    {
      header: "หัวข้อรายงาน",
      align: "left",
      width: "250px",
      render: (report) => (
        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
          {report.title}
          {/* {report.featured && (
            <span className="flex items-center px-1.5 py-0.5 rounded text-[8px] bg-orange-500 text-white font-extrabold uppercase leading-none">HOT</span>
          )} */}
        </div>
      )
    },
    {
      header: "รายละเอียดรายงาน",
      align: "left",
      render: (report) => (
        <BodyText as="span" className="text-slate-500 truncate block max-w-[400px]" title={report.description}>
          {report.description}
        </BodyText>
      )
    },
    {
      header: "ชนิดข้อมูล",
      align: "center",
      width: "120px",
      render: (report) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
          report.isExcel 
            ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
            : 'bg-slate-50 border-slate-100 text-slate-500'
        }`}>
          {report.isExcel ? 'Excel File' : 'Standard'}
        </span>
      )
    },
    {
      header: "",
      align: "center",
      width: "100px",
      render: (report) => (
        <button 
          onClick={(e) => {
            e.stopPropagation();
            navigate(report.path);
          }}
          className="inline-flex items-center justify-center whitespace-nowrap px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 text-xs font-semibold transition-all active:scale-95 shadow-sm"
        >
          <FaEye />
        </button>
      )
    }
  ];

  return (
    <div className="bg-white min-h-[calc(100vh-140px)] flex flex-col gap-6 p-8 max-w-[1600px] mx-auto w-full">
      {/* Top breadcrumbs and title bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <PageHeader 
          icon={TbChartBar}
          title="ศูนย์รายงานระบบสต็อกสินค้า"
          breadcrumbs={[
            { label: 'สต็อกสินค้า', onClick: () => navigate('/stock') },
            { label: 'รายงาน', active: true }
          ]}
        />
        
        {/* KPI metrics chips in title row */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { setShowOnlyFeatured(!showOnlyFeatured); setShowOnlyExcel(false); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
              showOnlyFeatured 
                ? 'bg-orange-50 border-orange-200 text-orange-600 shadow-sm' 
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <TbFlame size={15} />
            รายงานแนะนำ ({featuredReportsCount})
          </button>
          <button 
            onClick={() => { setShowOnlyExcel(!showOnlyExcel); setShowOnlyFeatured(false); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
              showOnlyExcel 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600 shadow-sm' 
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <TbTableExport size={15} />
            นำออก Excel ({excelReportsCount})
          </button>
        </div>
      </div>

      {/* TOP FILTERS ROW: Horizontal category navigation and available count stats */}
      <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-4 pb-2">
        {/* Horizontal Category Navigation */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
              activeTab === 'all' 
                ? 'bg-slate-900 border-slate-900 text-white shadow-sm shadow-slate-950/20' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <TbLayoutGrid size={15} /> 
            <span>รายงานสต็อกทั้งหมด</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${activeTab === 'all' ? 'bg-white/20 text-white font-semibold' : 'bg-slate-100 text-slate-500'}`}>
              {totalReportsCount}
            </span>
          </button>
          
          {reportCategories.map(cat => {
            const CatIcon = cat.icon;
            const isActive = activeTab === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
                  isActive 
                    ? 'bg-primary-500 border-primary-500 text-white shadow-sm shadow-primary-500/10' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <CatIcon size={15} /> 
                <span>{cat.categoryLabel}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${isActive ? 'bg-white/20 text-white font-semibold' : 'bg-slate-100 text-slate-500'}`}>
                  {cat.items.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Available reports count stats (styled cleanly horizontally) */}
        <div className="flex items-center gap-3 shrink-0 self-start xl:self-auto">
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold shadow-sm shadow-slate-950/15">
            <TbActivity size={14} className="text-primary-400 animate-pulse" />
            <BodyText as="span" className="text-xs font-semibold text-white leading-none">
              รายงานพร้อมใช้งาน: <span className="font-mono text-primary-400 text-sm font-bold">{filteredReports.length}</span> รายการ
            </BodyText>
          </div>
        </div>
      </div>

      <DashboardMainTable
        title="รายการรายงานสต็อก"
        subtitle={`${filteredReports.length} รายการ`}
        icon={TbSearch}
        columns={columns}
        data={filteredReports}
        onRowClick={(report) => handleReportClick(report)}
        isWhiteHeader={false}
        searchConfig={{
          value: searchQuery,
          onChange: setSearchQuery,
          placeholder: "ค้นหาตามชื่อรายงานหรือรายละเอียด..."
        }}
        headerActions={
          (searchQuery || showOnlyExcel || showOnlyFeatured || activeTab !== 'all') ? (
            <button 
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
            >
              <TbRefresh size={14} />
              ล้างตัวกรอง
            </button>
          ) : undefined
        }
      />

      <ScrollToTop />
    </div>
  );
};

export default StockReportHubPage;