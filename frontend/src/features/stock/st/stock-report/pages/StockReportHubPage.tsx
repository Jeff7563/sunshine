import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ScrollToTop, PageHeader, BodyText, SectionTitle, PageTitle } from '@/components';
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
  TbClockHour4,
  TbClipboardText,
  TbChevronRight,
  TbLayoutGrid,
  TbList,
  TbX,
  TbRefresh,
  TbEye,
  TbArrowRight,
  TbActivity,
  TbFlame,
  TbFilter,
  TbDatabase,
  TbLayersIntersect,
  TbPlayerPlay,
  TbCloudDownload
} from 'react-icons/tb';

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

const getCategoryColors = (categoryId: string) => {
  switch (categoryId) {
    case 'receive': 
      return { 
        hex: '#f59e0b', 
        bg: 'bg-amber-50', 
        text: 'text-amber-600', 
        border: 'border-amber-100', 
        hoverBg: 'group-hover:bg-amber-500', 
        hoverText: 'group-hover:text-white',
        hoverBorder: 'group-hover:border-amber-400',
        glow: 'rgba(245, 158, 11, 0.10)'
      };
    case 'inventory': 
      return { 
        hex: '#3b82f6', 
        bg: 'bg-blue-50', 
        text: 'text-blue-600', 
        border: 'border-blue-100', 
        hoverBg: 'group-hover:bg-blue-500', 
        hoverText: 'group-hover:text-white',
        hoverBorder: 'group-hover:border-blue-400',
        glow: 'rgba(59, 130, 246, 0.10)'
      };
    case 'transfer': 
      return { 
        hex: '#8b5cf6', 
        bg: 'bg-purple-50', 
        text: 'text-purple-600', 
        border: 'border-purple-100', 
        hoverBg: 'group-hover:bg-purple-500', 
        hoverText: 'group-hover:text-white',
        hoverBorder: 'group-hover:border-purple-400',
        glow: 'rgba(139, 92, 246, 0.10)'
      };
    case 'audit': 
      return { 
        hex: '#f43f5e', 
        bg: 'bg-rose-50', 
        text: 'text-rose-600', 
        border: 'border-rose-100', 
        hoverBg: 'group-hover:bg-rose-500', 
        hoverText: 'group-hover:text-white',
        hoverBorder: 'group-hover:border-rose-400',
        glow: 'rgba(244, 63, 94, 0.10)'
      };
    default: 
      return { 
        hex: '#64748b', 
        bg: 'bg-slate-50', 
        text: 'text-slate-600', 
        border: 'border-slate-100', 
        hoverBg: 'group-hover:bg-slate-500', 
        hoverText: 'group-hover:text-white',
        hoverBorder: 'group-hover:border-slate-400',
        glow: 'rgba(100, 116, 139, 0.10)'
      };
  }
};

const StockReportHubPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showOnlyExcel, setShowOnlyExcel] = useState<boolean>(false);
  const [showOnlyFeatured, setShowOnlyFeatured] = useState<boolean>(false);
  const [selectedReportPath, setSelectedReportPath] = useState<string>('');

  // Flattened reports
  const allReports = useMemo(() => {
    return reportCategories.flatMap(category => 
      category.items.map(item => ({
        ...item,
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

  // Handle active selection matching
  useEffect(() => {
    if (filteredReports.length > 0) {
      const isStillInList = filteredReports.some(r => r.path === selectedReportPath);
      if (!isStillInList) {
        setSelectedReportPath(filteredReports[0].path);
      }
    } else {
      setSelectedReportPath('');
    }
  }, [filteredReports, selectedReportPath]);

  // Find currently selected report details
  const selectedReport = useMemo(() => {
    return allReports.find(r => r.path === selectedReportPath) || null;
  }, [allReports, selectedReportPath]);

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
    setSelectedReportPath(report.path);
    if (window.innerWidth < 1024) {
      // Mobile / Tablet: directly navigate
      navigate(report.path);
    }
  };

  const getCategoryBadgeStyle = (categoryId: string) => {
    switch (categoryId) {
      case 'receive': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'inventory': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'transfer': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'audit': return 'bg-rose-50 text-rose-600 border-rose-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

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
          className="border-b-0 pb-0"
        />
        
        {/* KPI metrics chips in title row */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { setShowOnlyFeatured(!showOnlyFeatured); setShowOnlyExcel(false); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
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
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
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
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
              activeTab === 'all' 
                ? 'bg-slate-900 border-slate-900 text-white shadow-sm shadow-slate-950/20' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <TbLayoutGrid size={15} /> 
            <span>รายงานสต็อกทั้งหมด</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${activeTab === 'all' ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}>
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
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                  isActive 
                    ? 'bg-primary-500 border-primary-500 text-white shadow-sm shadow-primary-500/10' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <CatIcon size={15} /> 
                <span>{cat.categoryLabel}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${isActive ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}>
                  {cat.items.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Available reports count stats (styled cleanly horizontally) */}
        <div className="flex items-center gap-3 shrink-0 self-start xl:self-auto">
          <div className="flex items-center gap-2.5 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow-sm shadow-slate-950/15">
            <TbActivity size={14} className="text-primary-400 animate-pulse" />
            <BodyText as="span" className="text-xs font-bold text-white leading-none">
              รายงานพร้อมใช้งาน: <span className="font-mono text-primary-400 text-sm font-black">{filteredReports.length}</span> รายการ
            </BodyText>
          </div>
        </div>
      </div>

      {/* Main SaaS Layout: Split between cards explorer and right side preview details */}
      {/* Since the left category bar is moved to the top, cards now have plenty of horizontal width to breath */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Left/Middle Column workspace for reports cards and search toolbar */}
        <div className="flex-1 w-full space-y-6">
          
          {/* Toolbar: Search input + View switcher mode */}
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            {/* Live Search bar */}
            <div className="relative w-full max-w-sm group">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาตามชื่อรายงานหรือรายละเอียด..."
                className="w-full pl-11 pr-9 py-2.5 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-950 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none bg-slate-50/50 hover:bg-slate-50/80 focus:bg-white transition-all shadow-sm h-[38px]"
              />
              <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={16} />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <TbX size={16} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              {(searchQuery || showOnlyExcel || showOnlyFeatured || activeTab !== 'all') && (
                <button 
                  onClick={handleResetFilters}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                >
                  <TbRefresh size={14} />
                  ล้างตัวกรอง
                </button>
              )}

              {/* View Switcher toggle */}
              <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200/50 shrink-0">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-all ${
                    viewMode === 'grid'
                      ? 'bg-white text-slate-800 shadow-sm font-bold'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                  title="แสดงแบบการ์ด"
                >
                  <TbLayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-all ${
                    viewMode === 'list'
                      ? 'bg-white text-slate-800 shadow-sm font-bold'
                      : 'text-slate-400 hover:text-slate-600'
                  }`}
                  title="แสดงแบบตาราง"
                >
                  <TbList size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Grid or Table List display */}
          {filteredReports.length > 0 ? (
            viewMode === 'grid' ? (
              /* Highly polished Premium Grid layout with mini visual representations & active selection */
              /* NOTE: 3 columns on desktop provides plenty of width and space without looking crowded */
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredReports.map(report => {
                  const ItemIcon = report.icon;
                  const colors = getCategoryColors(report.categoryId);
                  const isSelected = selectedReportPath === report.path;

                  return (
                    <div
                      key={report.path}
                      onClick={() => handleReportClick(report)}
                      style={{ '--theme-glow': colors.glow } as React.CSSProperties}
                      className={`group relative bg-white rounded-2xl border p-6 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer ${
                        isSelected 
                          ? 'border-primary-500 shadow-lg shadow-primary-500/5 ring-2 ring-primary-500/10' 
                          : 'border-slate-200 hover:border-slate-300 hover:shadow-[0_12px_32px_var(--theme-glow)] hover:-translate-y-0.5'
                      }`}
                    >
                      {/* Dynamic Side Indicator */}
                      {isSelected && (
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary-500 rounded-r-md" />
                      )}

                      <div className="space-y-4">
                        {/* Upper row: icon + tags */}
                        <div className="flex items-start justify-between">
                          <div className={`p-2.5 rounded-xl transition-colors duration-300 border ${
                            isSelected 
                              ? 'bg-primary-500 text-white border-primary-500' 
                              : 'bg-slate-50 border-slate-100 text-slate-500 group-hover:bg-slate-100 group-hover:text-slate-700'
                          }`}>
                            <ItemIcon size={20} />
                          </div>
                          
                          <div className="flex items-center gap-1.5">
                            {report.featured && (
                              <BodyText as="span" className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-50 text-orange-600 border border-orange-100">
                                <TbFlame size={10} /> แนะนำ
                              </BodyText>
                            )}
                            <BodyText as="span" className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              report.isExcel 
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                : 'bg-slate-50 text-slate-400 border-slate-100'
                            }`}>
                              {report.isExcel ? 'Excel' : 'Report'}
                            </BodyText>
                          </div>
                        </div>

                        {/* Title and details */}
                        <div className="space-y-1.5">
                          <SectionTitle as="h3" className="text-sm font-bold text-slate-800 tracking-tight transition-colors group-hover:text-primary-500">
                            {report.title}
                          </SectionTitle>
                          <BodyText as="p" className="text-xs text-slate-500 font-medium leading-relaxed">
                            {report.description}
                          </BodyText>
                        </div>

                        </div>

                      <div className="border-t border-slate-100/80 mt-4 pt-3.5 flex items-center justify-between text-xs font-bold text-slate-500 transition-all">
                        <BodyText as="span" className="text-[13px] font-bold text-slate-500 group-hover:text-primary-600 transition-colors">
                          {report.isExcel ? 'นำออกข้อมูล Excel' : 'ดูตัวอย่างโครงสร้าง'}
                        </BodyText>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(report.path);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-primary-50 text-primary-600 hover:bg-primary-500 hover:text-white transition-all flex items-center gap-1 border border-primary-100 shadow-sm"
                        >
                          เปิดใช้งาน
                          <TbChevronRight size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Compact structured List View table matching setup-web */
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                        <th className="px-6 py-4 w-14 text-center">#</th>
                        <th className="px-6 py-4 text-left w-44">ระบบหลัก</th>
                        <th className="px-6 py-4 text-left">หัวข้อรายงาน</th>
                        <th className="px-6 py-4 text-left">รายละเอียดรายงาน</th>
                        <th className="px-6 py-4 text-center w-32">ชนิดข้อมูล</th>
                        <th className="px-4 py-4 text-center w-28"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                      {filteredReports.map((report, idx) => {
                        const ItemIcon = report.icon;
                        const isSelected = selectedReportPath === report.path;
                        return (
                          <tr 
                            key={report.path} 
                            className={`transition-colors cursor-pointer ${
                              isSelected ? 'bg-primary-50/30' : 'hover:bg-slate-50/50'
                            }`}
                            onClick={() => handleReportClick(report)}
                          >
                            <td className="px-6 py-4 text-center font-mono text-slate-400">{idx + 1}</td>
                            <td className="px-6 py-4 text-left">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeStyle(report.categoryId)}`}>
                                <ItemIcon size={12} />
                                {report.categoryLabel}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-left font-bold text-slate-800">
                              <div className="flex items-center gap-1.5">
                                {report.title}
                                {report.featured && (
                                  <span className="flex items-center px-1.5 py-0.5 rounded text-[8px] bg-orange-500 text-white font-extrabold uppercase leading-none">HOT</span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-left text-slate-500 font-medium max-w-[320px] truncate" title={report.description}>
                              {report.description}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                report.isExcel 
                                  ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                                  : 'bg-slate-50 border-slate-100 text-slate-500'
                              }`}>
                                {report.isExcel ? 'Excel File' : 'Standard'}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                              <button 
                                onClick={() => navigate(report.path)}
                                className="inline-flex items-center justify-center whitespace-nowrap px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 text-xs font-bold transition-all active:scale-95 shadow-sm"
                              >
                                เปิดดู
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          ) : (
            /* Empty Filter Search Results State */
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200 shadow-sm">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200/50">
                <TbSearch className="text-slate-400" size={28} />
              </div>
              <SectionTitle as="h4" className="text-xs font-bold text-slate-700">ไม่พบข้อมูลรายงานตามตัวเลือก</SectionTitle>
              <BodyText as="p" className="text-[11px] text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                กรุณาปรับเงื่อนไขคำค้นหาหรือตัวกรองหมวดหมู่ทางซ้ายมือของคุณ หรือกด <span onClick={handleResetFilters} className="text-primary-500 font-bold hover:underline cursor-pointer">"ล้างตัวกรอง"</span> เพื่อดูรายงานทั้งหมด
              </BodyText>
            </div>
          )}
        </div>

        {/* Right Preview Pane: Detailed report information (only on desktop/lg sizes) */}
        {selectedReport ? (
          <div className="hidden lg:flex flex-col w-[340px] xl:w-[380px] bg-white rounded-2xl border border-slate-200 p-6 space-y-8 shadow-sm lg:sticky lg:top-8 animate-in fade-in duration-300">
            
            {/* Report Header preview */}
            <div className="space-y-4 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-extrabold uppercase tracking-wider ${getCategoryBadgeStyle(selectedReport.categoryId)}`}>
                  {selectedReport.categoryLabel}
                </span>
              </div>
              <div className="flex gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md shadow-slate-100`}
                  style={{ backgroundColor: getCategoryColors(selectedReport.categoryId).hex }}
                >
                  {(() => {
                    const SelectedIcon = selectedReport.icon;
                    return <SelectedIcon size={22} />;
                  })()}
                </div>
                <div className="space-y-1">
                  <SectionTitle as="h4" className="text-sm font-bold text-slate-800 leading-snug">
                    {selectedReport.title}
                  </SectionTitle>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                    <TbDatabase size={11} className="text-slate-400" />
                    <span className="font-mono">{selectedReport.primaryTable}</span>
                  </div>
                </div>
              </div>
              <BodyText as="p" className="text-xs text-slate-500 font-medium leading-relaxed mt-2 pt-2 border-t border-dashed border-slate-100">
                {selectedReport.description}
              </BodyText>
            </div>

            {/* Columns / Fields Structure details */}
            {selectedReport.columns && selectedReport.columns.length > 0 && (
              <div className="space-y-3">
                <BodyText className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TbLayersIntersect size={12} />
                  โครงสร้างคอลัมน์ ({selectedReport.columns.length})
                </BodyText>
                <div className="flex flex-wrap gap-1.5 max-h-[160px] overflow-y-auto custom-scrollbar pr-1 pt-0.5">
                  {selectedReport.columns.map((col, idx) => (
                    <span 
                      key={idx} 
                      className="inline-flex items-center px-2.5 py-1 rounded bg-slate-50 border border-slate-200/60 text-[10px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:border-slate-300"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Available filter params */}
            {selectedReport.parameters && selectedReport.parameters.length > 0 && (
              <div className="space-y-3 pt-2">
                <BodyText className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TbFilter size={12} />
                  เงื่อนไขตัวกรองในหน้ารายงาน
                </BodyText>
                <div className="space-y-2 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  {selectedReport.parameters.map((param, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-600 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 shrink-0" />
                      <BodyText as="span" className="text-xs text-slate-600 font-semibold">{param}</BodyText>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Run speed optimization badge */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/30 text-xs font-bold">
              <div className="flex items-center gap-1.5 text-slate-400">
                <TbClockHour4 size={13} />
                <BodyText as="span" className="text-xs text-slate-400 font-bold">เวลาประมวลผลประมาณ:</BodyText>
              </div>
              <span className="text-emerald-600 font-mono font-bold">{selectedReport.estimatedTime}</span>
            </div>

            {/* Action buttons */}
            <div className="space-y-2 pt-2">
              <button
                onClick={() => navigate(selectedReport.path)}
                className="w-full flex items-center justify-between px-4 py-3 bg-primary-500 hover:bg-primary-600 text-white rounded-xl text-xs font-bold shadow-md shadow-primary-500/10 active:scale-95 transition-all select-none"
              >
                <span className="flex items-center gap-2">
                  <TbPlayerPlay size={14} /> 
                  เปิดใช้งานรายงาน
                </span>
                <TbChevronRight size={14} />
              </button>

              {selectedReport.isExcel ? (
                <button
                  onClick={() => navigate(selectedReport.path)}
                  className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-700 rounded-xl text-[10px] font-bold transition-all select-none"
                >
                  <TbCloudDownload size={14} />
                  ส่งออกด่วนทันที
                </button>
              ) : (
                (() => {
                  const excelReport = allReports.find(
                    r => r.categoryId === selectedReport.categoryId && r.isExcel
                  );
                  if (excelReport) {
                    return (
                      <button
                        onClick={() => navigate(excelReport.path)}
                        className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-xl text-[10px] font-bold transition-all select-none"
                      >
                        <TbTableExport size={14} />
                        สลับไปดูเวอร์ชัน Excel (.xlsx)
                      </button>
                    );
                  }
                  return null;
                })()
              )}
            </div>
          </div>
        ) : (
          <div className="hidden lg:flex flex-col w-[340px] xl:w-[380px] bg-slate-50/50 rounded-2xl border border-slate-200 border-dashed p-6 items-center justify-center text-center text-slate-400 min-h-[300px]">
            <TbDatabase size={32} className="opacity-30 mb-2" />
            <SectionTitle as="h4" className="text-xs font-bold">เลือกรายงานเพื่อดูข้อมูลย่อ</SectionTitle>
            <BodyText as="p" className="text-[10px] max-w-[200px] mt-1 leading-relaxed">
              คลิกเลือกหัวข้อรายงานการ์ดใด ๆ เพื่อแสดงตัวอย่างโครงสร้างคอลัมน์และตัวกรองที่เกี่ยวข้อง
            </BodyText>
          </div>
        )}
      </div>

      <ScrollToTop />
    </div>
  );
};

export default StockReportHubPage;
