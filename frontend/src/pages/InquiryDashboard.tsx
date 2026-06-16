import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader, BodyText, SectionTitle, PageTitle } from '@/components';
import {
  TbBuildingWarehouse,
  TbCashRegister,
  TbGift,
  TbSearch,
  TbArrowsTransferDown,
  TbClockHour4,
  TbAdjustmentsHorizontal,
  TbCalendarSearch,
  TbCalendarStats,
  TbCar,
  TbChecklist,
  TbTruckDelivery,
  TbFileInvoice,
  TbRosetteDiscountCheck,
  TbHistory,
  TbFileDescription,
  TbPackage,
  TbPackages,
  TbClockExclamation,
  TbRefresh,
  TbTableExport,
  TbChartBar,
  TbChevronRight,
  TbLayoutGrid,
  TbList,
  TbX,
  TbFlame,
  TbFilter,
  TbDatabase,
  TbLayersIntersect,
  TbPlayerPlay,
  TbCloudDownload,
  TbActivity
} from 'react-icons/tb';

type InquiryItem = {
  title: string;
  description: string;
  icon: React.ElementType;
  path?: string;
  featured?: boolean;
  fieldsCount?: number;
  columns?: string[];
  parameters?: string[];
  estimatedTime?: string;
  primaryTable?: string;
};

type InquiryCategory = {
  id: string;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  items: InquiryItem[];
};

const inquiryCategories: InquiryCategory[] = [
  {
    id: 'stock',
    categoryLabel: 'หมวด Stock',
    title: 'แบบสอบถาม Stock สินค้า',
    subtitle: 'คลังสินค้าและสถานะรถในสต็อก',
    description: 'รวมเมนูสอบถามสต็อกสินค้าเพื่อตรวจสอบข้อมูลรถในคลัง สถานะพร้อมขาย การรับเข้า และรายการระหว่างทาง',
    icon: TbBuildingWarehouse,
    items: [
      {
        title: 'สอบถามตามเงื่อนไข',
        description: 'เปิดหน้าสอบถามหลักสำหรับค้นหาสต็อกสินค้าตามตัวกรองที่ต้องการ',
        icon: TbAdjustmentsHorizontal,
        path: '/inquiry',
        featured: true,
        fieldsCount: 8,
        columns: ['เลขตัวถัง', 'เลขเครื่องยนต์', 'ยี่ห้อ/รุ่น', 'สีรถ', 'สถานะ', 'คลังปัจจุบัน', 'จำนวนวันในคลัง', 'ต้นทุน'],
        parameters: ['คลังสินค้า', 'สถานะรถ', 'ยี่ห้อ', 'รุ่น', 'เลขตัวถัง/เครื่องยนต์'],
        estimatedTime: '< 1.2 วินาที',
        primaryTable: 'st_vehicle_inventory'
      },
      {
        title: 'สอบถามตามวันที่รับสินค้า',
        description: 'ตรวจสอบรายการรับเข้าสินค้าตามวันที่และเงื่อนไขที่เกี่ยวข้อง',
        icon: TbCalendarSearch,
        path: '/inquiry/by-receiving-date',
        fieldsCount: 7,
        columns: ['วันที่รับ', 'เลขที่รับเข้า', 'เลขตัวถัง', 'ยี่ห้อ/รุ่น', 'สีรถ', 'คลังสินค้า', 'ผู้จำหน่าย'],
        parameters: ['ช่วงวันที่รับเข้า', 'ผู้จำหน่าย/เจ้าหนี้', 'คลังสินค้า', 'ยี่ห้อ'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'st_stock_receive'
      },
      {
        title: 'สอบถามสต็อก ณ วันที่',
        description: 'ดูภาพรวมสินค้าคงเหลือ ณ วันที่อ้างอิงที่ต้องการตรวจสอบ',
        icon: TbCalendarStats,
        path: '/inquiry/stock-on-date',
        featured: true,
        fieldsCount: 6,
        columns: ['ณ วันที่', 'เลขตัวถัง', 'รุ่นรถ', 'สีรถ', 'สถานะในวันนั้น', 'คลังสินค้า'],
        parameters: ['ระบุวันที่', 'สถานะสินค้า', 'คลังสินค้า'],
        estimatedTime: '< 2.0 วินาที',
        primaryTable: 'st_vehicle_inventory_snapshot'
      },
      {
        title: 'สอบถามตามเลขตัวถัง / เลขทะเบียน',
        description: 'ค้นหารถรายคันจากเลขตัวถังหรือเลขทะเบียนในระบบสต็อก',
        icon: TbCar,
        path: '/inquiry/vehicle-stock',
        fieldsCount: 8,
        columns: ['เลขตัวถัง', 'เลขทะเบียน', 'รุ่นรถ', 'สีรถ', 'สถานะปัจจุบัน', 'ประวัติรับเข้า', 'ประวัติโอนย้าย', 'ประวัติขาย'],
        parameters: ['เลขตัวถัง (VIN)', 'เลขทะเบียนรถ'],
        estimatedTime: '< 0.5 วินาที',
        primaryTable: 'st_vehicle'
      },
      {
        title: 'สอบถามสินค้าพร้อมขาย',
        description: 'ดูรายการรถหรือสินค้าที่อยู่ในสถานะพร้อมขายปัจจุบัน',
        icon: TbChecklist,
        path: '/inquiry/sellable-stock',
        fieldsCount: 5,
        columns: ['เลขตัวถัง', 'รุ่นรถ/สีรถ', 'คลังสินค้า', 'วันที่เริ่มพร้อมขาย', 'อายุสต็อก (วัน)'],
        parameters: ['สาขา/คลังสินค้า', 'ยี่ห้อรถ', 'รุ่นรถ'],
        estimatedTime: '< 1.0 วินาที',
        primaryTable: 'st_vehicle_inventory'
      },
      {
        title: 'สอบถามสินค้าระหว่างทาง',
        description: 'ตรวจสอบสินค้าที่กำลังโอนย้ายหรือยังไม่ถึงปลายทาง',
        icon: TbTruckDelivery,
        path: '/inquiry/in-transit',
        fieldsCount: 6,
        columns: ['เลขที่ใบโอน', 'วันที่ส่งออก', 'คลังต้นทาง', 'คลังเป้าหมาย', 'เลขตัวถัง', 'รุ่นรถ'],
        parameters: ['คลังต้นทาง', 'คลังเป้าหมาย', 'ช่วงวันที่โอนย้าย'],
        estimatedTime: '< 1.5 วินาที',
        primaryTable: 'st_transfer_in_transit'
      },
    ]
  },
  {
    id: 'sell',
    categoryLabel: 'หมวด Sell',
    title: 'แบบสอบถาม Sell',
    subtitle: 'ติดตามข้อมูลการขายและเอกสารที่เกี่ยวข้อง',
    description: 'เตรียมพื้นที่สำหรับเมนูสอบถามงานขาย เช่น สถานะใบขาย การจองรถ ประวัติส่งมอบ และการติดตามเอกสารลูกค้า',
    icon: TbCashRegister,
    items: [
      {
        title: 'สอบถามใบขาย',
        description: 'เตรียมหน้าตรวจสอบใบขายและเอกสารอ้างอิงของงานขาย',
        icon: TbFileInvoice,
        fieldsCount: 6,
        columns: ['เลขที่ใบขาย', 'วันที่ขาย', 'ชื่อลูกค้า', 'พนักงานขาย', 'เลขตัวถังรถ', 'สถานะ'],
        parameters: ['เลขที่ใบขาย', 'ชื่อลูกค้า', 'สถานะใบขาย'],
        estimatedTime: '< 1.2 วินาที',
        primaryTable: 'sl_sales_invoice'
      },
      {
        title: 'สอบถามสถานะการจอง',
        description: 'เตรียมพื้นที่สำหรับติดตามสถานะการจองและการอนุมัติ',
        icon: TbRosetteDiscountCheck,
        fieldsCount: 6,
        columns: ['เลขที่ใบจอง', 'วันที่จอง', 'ชื่อลูกค้า', 'รุ่นรถที่จอง', 'สถานะการจอง', 'วันนัดรับรถ'],
        parameters: ['สถานะการจอง', 'ช่วงวันที่จอง', 'ชื่อพนักงานขาย'],
        estimatedTime: '< 1.0 วินาที',
        primaryTable: 'sl_booking'
      },
      {
        title: 'สอบถามประวัติส่งมอบ',
        description: 'เตรียมพื้นที่สำหรับตรวจสอบประวัติส่งมอบรถให้ลูกค้า',
        icon: TbHistory,
        fieldsCount: 6,
        columns: ['เลขที่ใบส่งมอบ', 'วันที่ส่งมอบ', 'ชื่อลูกค้า', 'เลขตัวถังรถ', 'ทะเบียนรถ', 'ผู้ส่งมอบ'],
        parameters: ['ช่วงวันที่ส่งมอบ', 'เลขตัวถัง', 'ชื่อลูกค้า'],
        estimatedTime: '< 1.2 วินาที',
        primaryTable: 'sl_delivery'
      },
      {
        title: 'สอบถามเอกสารลูกค้า',
        description: 'เตรียมหน้าสรุปเอกสารประกอบการขายและสถานะการรับเอกสาร',
        icon: TbFileDescription,
        fieldsCount: 5,
        columns: ['เลขที่อ้างอิง', 'ชื่อลูกค้า', 'ประเภทเอกสาร', 'สถานะเอกสาร', 'วันที่รับเอกสาร'],
        parameters: ['ประเภทเอกสาร', 'สถานะเอกสาร', 'ชื่อลูกค้า'],
        estimatedTime: '< 0.8 วินาที',
        primaryTable: 'sl_customer_document'
      },
    ]
  },
  {
    id: 'premium',
    categoryLabel: 'หมวดของแถม',
    title: 'แบบสอบถามของแถม',
    subtitle: 'รายการของแถม โปรโมชั่น และการเบิกจ่าย',
    description: 'เตรียมพื้นที่สำหรับแบบสอบถามของแถม เพื่อดูสถานะสต็อกของแถม การเบิกจ่าย การคืนสินค้า และรายการค้างส่ง',
    icon: TbGift,
    items: [
      {
        title: 'สอบถามสต็อกของแถม',
        description: 'เตรียมเมนูตรวจสอบจำนวนคงเหลือและสถานะของแถมในคลัง',
        icon: TbPackage,
        fieldsCount: 5,
        columns: ['รหัสของแถม', 'ชื่อของแถม', 'ประเภท', 'จำนวนคงเหลือ', 'คลังที่เก็บ'],
        parameters: ['รหัส/ชื่อของแถม', 'คลังสินค้า', 'ประเภทของแถม'],
        estimatedTime: '< 0.8 วินาที',
        primaryTable: 'pm_premium_stock'
      },
      {
        title: 'สอบถามการเบิกจ่าย',
        description: 'เตรียมพื้นที่สำหรับค้นหาประวัติการเบิกจ่ายของแถม',
        icon: TbPackages,
        fieldsCount: 6,
        columns: ['เลขที่ใบเบิก', 'วันที่เบิก', 'รหัสของแถม', 'จำนวนเบิก', 'อ้างอิงใบขาย', 'ผู้เบิก'],
        parameters: ['ช่วงวันที่เบิก', 'เลขที่ใบเบิก', 'อ้างอิงใบขาย'],
        estimatedTime: '< 1.0 วินาที',
        primaryTable: 'pm_issue'
      },
      {
        title: 'สอบถามรายการค้างส่ง',
        description: 'เตรียมรายการติดตามของแถมที่ยังส่งมอบไม่ครบหรือรอดำเนินการ',
        icon: TbClockExclamation,
        fieldsCount: 6,
        columns: ['เลขที่เอกสาร', 'วันที่ทำรายการ', 'ลูกค้า', 'ของแถมค้างส่ง', 'จำนวนค้าง', 'นัดหมายส่ง'],
        parameters: ['ช่วงวันที่นัดหมาย', 'ชื่อลูกค้า', 'สถานะค้างส่ง'],
        estimatedTime: '< 1.2 วินาที',
        primaryTable: 'pm_pending_delivery'
      },
      {
        title: 'สอบถามประวัติรับคืน / แลกเปลี่ยน',
        description: 'เตรียมพื้นที่สำหรับตรวจสอบประวัติรับคืนและเปลี่ยนของแถม',
        icon: TbRefresh,
        fieldsCount: 6,
        columns: ['เลขที่รับคืน', 'วันที่รับคืน', 'รหัสของแถม', 'สาเหตุ', 'ลูกค้า', 'สถานะเปลี่ยนใหม่'],
        parameters: ['ช่วงวันที่', 'รหัสของแถม', 'สาเหตุ'],
        estimatedTime: '< 1.0 วินาที',
        primaryTable: 'pm_return'
      },
    ]
  }
];

const getCategoryColors = (categoryId: string) => {
  switch (categoryId) {
    case 'stock': 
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
    case 'sell': 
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
    case 'premium': 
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

const InquiryDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showOnlyFeatured, setShowOnlyFeatured] = useState<boolean>(false);
  const [selectedReportPath, setSelectedReportPath] = useState<string>('');

  // Flattened inquiries
  const allInquiries = useMemo(() => {
    return inquiryCategories.flatMap(category => 
      category.items.map((item, idx) => ({
        ...item,
        categoryId: category.id,
        categoryLabel: category.categoryLabel,
        uniqueId: item.path || `${category.id}-${idx}`
      }))
    );
  }, []);

  // Filtered inquiries logic
  const filteredInquiries = useMemo(() => {
    return allInquiries.filter(inquiry => {
      const matchesTab = activeTab === 'all' || inquiry.categoryId === activeTab;
      const matchesFeatured = !showOnlyFeatured || inquiry.featured;
      const matchesSearch = searchQuery === '' || 
        inquiry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inquiry.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inquiry.categoryLabel.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesFeatured && matchesSearch;
    });
  }, [allInquiries, activeTab, searchQuery, showOnlyFeatured]);

  // Handle active selection matching
  useEffect(() => {
    if (filteredInquiries.length > 0) {
      const isStillInList = filteredInquiries.some(r => r.uniqueId === selectedReportPath);
      if (!isStillInList) {
        setSelectedReportPath(filteredInquiries[0].uniqueId);
      }
    } else {
      setSelectedReportPath('');
    }
  }, [filteredInquiries, selectedReportPath]);

  // Find currently selected report details
  const selectedReport = useMemo(() => {
    return allInquiries.find(r => r.uniqueId === selectedReportPath) || null;
  }, [allInquiries, selectedReportPath]);

  const featuredReportsCount = allInquiries.filter(r => r.featured).length;
  const totalReportsCount = allInquiries.length;

  const handleResetFilters = () => {
    setActiveTab('all');
    setSearchQuery('');
    setShowOnlyFeatured(false);
  };

  const handleReportClick = (report: typeof allInquiries[0]) => {
    setSelectedReportPath(report.uniqueId);
    if (window.innerWidth < 1024 && report.path) {
      // Mobile / Tablet: directly navigate
      navigate(report.path);
    }
  };

  const getCategoryBadgeStyle = (categoryId: string) => {
    switch (categoryId) {
      case 'stock': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'sell': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'premium': return 'bg-purple-50 text-purple-600 border-purple-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="bg-white min-h-[calc(100vh-140px)] flex flex-col gap-6 p-8 max-w-[1600px] mx-auto w-full">
      {/* Top breadcrumbs and title bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <PageHeader 
          icon={TbSearch}
          title="ศูนย์รวมเมนูแบบสอบถาม"
          breadcrumbs={[
            { label: 'แบบสอบถาม', active: true }
          ]}
          className="border-b-0 pb-0"
        />
        
        {/* KPI metrics chips in title row */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => { setShowOnlyFeatured(!showOnlyFeatured); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
              showOnlyFeatured 
                ? 'bg-orange-50 border-orange-200 text-orange-600 shadow-sm' 
                : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
            }`}
          >
            <TbFlame size={15} />
            แบบสอบถามแนะนำ ({featuredReportsCount})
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
            <span>แบบสอบถามทั้งหมด</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${activeTab === 'all' ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-500'}`}>
              {totalReportsCount}
            </span>
          </button>
          
          {inquiryCategories.map(cat => {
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
              แบบสอบถามพร้อมใช้งาน: <span className="font-mono text-primary-400 text-sm font-black">{filteredInquiries.length}</span> รายการ
            </BodyText>
          </div>
        </div>
      </div>

      {/* Main SaaS Layout: Split between cards explorer and right side preview details */}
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
                placeholder="ค้นหาตามชื่อแบบสอบถามหรือรายละเอียด..."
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
              {(searchQuery || showOnlyFeatured || activeTab !== 'all') && (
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
          {filteredInquiries.length > 0 ? (
            viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredInquiries.map(inquiry => {
                  const ItemIcon = inquiry.icon;
                  const colors = getCategoryColors(inquiry.categoryId);
                  const isSelected = selectedReportPath === inquiry.uniqueId;

                  return (
                    <div
                      key={inquiry.uniqueId}
                      onClick={() => handleReportClick(inquiry)}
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
                            {inquiry.featured && (
                              <BodyText as="span" className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-50 text-orange-600 border border-orange-100">
                                <TbFlame size={10} /> แนะนำ
                              </BodyText>
                            )}
                            <BodyText as="span" className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border bg-slate-50 text-slate-400 border-slate-100`}>
                              Inquiry
                            </BodyText>
                          </div>
                        </div>

                        {/* Title and details */}
                        <div className="space-y-1.5">
                          <SectionTitle as="h3" className="text-sm font-bold text-slate-800 tracking-tight transition-colors group-hover:text-primary-500">
                            {inquiry.title}
                          </SectionTitle>
                          <BodyText as="p" className="text-xs text-slate-500 font-medium leading-relaxed">
                            {inquiry.description}
                          </BodyText>
                        </div>
                      </div>

                      {/* Footer Row action button */}
                      <div className="border-t border-slate-100/80 mt-4 pt-3.5 flex items-center justify-between text-xs font-bold text-slate-500 transition-all">
                        <BodyText as="span" className="text-[13px] font-bold text-slate-500 group-hover:text-primary-600 transition-colors">
                          ดูตัวอย่างโครงสร้าง
                        </BodyText>
                        <button 
                          disabled={!inquiry.path}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (inquiry.path) navigate(inquiry.path);
                          }}
                          className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 border shadow-sm ${
                            inquiry.path
                              ? 'bg-primary-50 text-primary-600 hover:bg-primary-500 hover:text-white border-primary-100'
                              : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                          }`}
                        >
                          {inquiry.path ? 'เปิดใช้งาน' : 'เตรียมเมนู'}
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
                        <th className="px-6 py-4 text-left">หัวข้อแบบสอบถาม</th>
                        <th className="px-6 py-4 text-left">รายละเอียดแบบสอบถาม</th>
                        <th className="px-4 py-4 text-center w-28"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
                      {filteredInquiries.map((inquiry, idx) => {
                        const ItemIcon = inquiry.icon;
                        const isSelected = selectedReportPath === inquiry.uniqueId;
                        return (
                          <tr 
                            key={inquiry.uniqueId} 
                            className={`transition-colors cursor-pointer ${
                              isSelected ? 'bg-primary-50/30' : 'hover:bg-slate-50/50'
                            }`}
                            onClick={() => handleReportClick(inquiry)}
                          >
                            <td className="px-6 py-4 text-center font-mono text-slate-400">{idx + 1}</td>
                            <td className="px-6 py-4 text-left">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeStyle(inquiry.categoryId)}`}>
                                <ItemIcon size={12} />
                                {inquiry.categoryLabel}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-left font-bold text-slate-800">
                              <div className="flex items-center gap-1.5">
                                {inquiry.title}
                                {inquiry.featured && (
                                  <span className="flex items-center px-1.5 py-0.5 rounded text-[8px] bg-orange-500 text-white font-extrabold uppercase leading-none">HOT</span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-left text-slate-500 font-medium max-w-[320px] truncate" title={inquiry.description}>
                              {inquiry.description}
                            </td>
                            <td className="px-4 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                              <button 
                                disabled={!inquiry.path}
                                onClick={() => inquiry.path && navigate(inquiry.path)}
                                className={`inline-flex items-center justify-center whitespace-nowrap px-4 py-2 rounded-xl border text-xs font-bold transition-all shadow-sm ${
                                  inquiry.path
                                    ? 'bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border-slate-200 active:scale-95'
                                    : 'bg-slate-50 text-slate-400 border-slate-100 cursor-not-allowed opacity-60'
                                }`}
                              >
                                {inquiry.path ? 'เปิดดู' : 'เตรียมเมนู'}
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
              <SectionTitle as="h4" className="text-xs font-bold text-slate-700">ไม่พบข้อมูลแบบสอบถามตามตัวเลือก</SectionTitle>
              <BodyText as="p" className="text-[11px] text-slate-400 mt-2 max-w-xs mx-auto leading-relaxed">
                กรุณาปรับเงื่อนไขคำค้นหาหรือตัวกรองหมวดหมู่ทางซ้ายมือของคุณ หรือกด <span onClick={handleResetFilters} className="text-primary-500 font-bold hover:underline cursor-pointer">"ล้างตัวกรอง"</span> เพื่อดูแบบสอบถามทั้งหมด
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
                  เงื่อนไขตัวกรองในหน้าสอบถาม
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
            {selectedReport.estimatedTime && (
              <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-100 bg-slate-50/30 text-xs font-bold">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <TbClockHour4 size={13} />
                  <BodyText as="span" className="text-xs text-slate-400 font-bold">เวลาประมวลผลประมาณ:</BodyText>
                </div>
                <span className="text-emerald-600 font-mono font-bold">{selectedReport.estimatedTime}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="space-y-2 pt-2">
              <button
                disabled={!selectedReport.path}
                onClick={() => selectedReport.path && navigate(selectedReport.path)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold shadow-md active:scale-95 transition-all select-none ${
                  selectedReport.path
                    ? 'bg-primary-500 hover:bg-primary-600 text-white shadow-primary-500/10'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-70 shadow-none'
                }`}
              >
                <span className="flex items-center gap-2">
                  <TbPlayerPlay size={14} /> 
                  {selectedReport.path ? 'เปิดใช้งานแบบสอบถาม' : 'อยู่ระหว่างเตรียมเมนู'}
                </span>
                {selectedReport.path && <TbChevronRight size={14} />}
              </button>
            </div>

          </div>
        ) : null}
      </div>
    </div>
  );
};

export default InquiryDashboard;