import { DashboardMainTable, type ColumnDefinition, type DateFilterValue } from '@/components';
import { FaBan, FaCheck, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbAlertCircle, TbPencil, TbBan } from 'react-icons/tb';

import type { StockRepairItem } from '../types';
import { BodyText } from '@/components/data-display/Typography';

interface RepairMainTableProps {
  title: string;
  subtitle?: string;
  icon: any;
  headerActions?: React.ReactNode;
  dateFilter?: {
    value: DateFilterValue;
    onChange: (val: DateFilterValue) => void;
    label?: string;
  };
  paginatedItems: StockRepairItem[];
  onEdit: (item: StockRepairItem) => void;
  onCancelRequest: (id: number, reason: string) => void;
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  searchConfig?: {
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
  };
}

const RepairMainTable = ({
  title,
  subtitle,
  icon: Icon,
  headerActions,
  paginatedItems,
  onEdit,
  onCancelRequest,
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  searchConfig,
  dateFilter
}: RepairMainTableProps) => {

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <BodyText as="span" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-600 border border-amber-100 shadow-sm uppercase tracking-wider"><TbAlertCircle className="w-3.5 h-3.5" /> รอดำเนินการ</BodyText>;
      case 'cancelled':
        return <BodyText as="span" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-100 shadow-sm uppercase tracking-wider"><FaBan className="w-3 h-3" /> ยกเลิกแล้ว</BodyText>;
      case 'completed':
        return <BodyText as="span" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-primary-50 text-primary-600 border border-primary-100 shadow-sm uppercase tracking-wider"><FaCheck className="w-3 h-3" /> เสร็จสิ้น</BodyText>;
      default:
        return <BodyText as="span" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold bg-green-50 text-green-600 border border-green-100 shadow-sm uppercase tracking-wider"><FaCheck className="w-3 h-3" /> ปกติ</BodyText>;
    }
  };

  const columns: ColumnDefinition<StockRepairItem>[] = [
    {
      header: 'เลขที่ JOB',
      width: '12rem',
      render: (item) => (
        <>
          <BodyText as="div" className="font-semibold text-primary-600 text-base tracking-tight">{item.job_no}</BodyText>
          <BodyText as="div" className="text-xs font-bold text-gray-400 mt-1 uppercase">โดย: {item.created_by || 'system'}</BodyText>
        </>
      )
    },
    {
      header: 'สถานะ',
      align: 'center',
      width: '8rem',
      render: (item) => getStatusBadge(item.current_status)
    },
    {
      header: 'เลขตัวถัง',
      width: '12rem',
      render: (item) => <BodyText as="div" className="font-semibold text-gray-950 text-base font-mono tracking-wider">{item.chassis_no}</BodyText>
    },
    {
      header: 'ทะเบียน',
      width: '8rem',
      render: (item) => <BodyText as="div" className="text-base text-gray-950 font-semibold uppercase">{item.license_plate || '-'}</BodyText>
    },
    {
      header: 'ยี่ห้อ / รุ่น',
      width: '12rem',
      render: (item) => <BodyText as="div" className="font-semibold text-gray-950 text-base truncate max-w-[200px]">{item.model_desc || item.model_name}</BodyText>
    },
    {
      header: 'แบบ',
      align: 'center',
      width: '8rem',
      render: (item) => <BodyText as="div" className="text-base font-semibold text-gray-950 uppercase">{item.sub_model || '-'}</BodyText>
    },
    {
      header: 'สีรถ',
      align: 'center',
      width: '8rem',
      render: (item) => <BodyText as="div" className="text-base font-semibold text-gray-950 uppercase">{item.color || '-'}</BodyText>
    },
    {
      header: 'วันที่บันทึก',
      align: 'center',
      width: '8rem',
      render: (item) => <BodyText as="div" className="text-gray-950 font-semibold text-base tabular-nums">{item.record_date}</BodyText>
    },
    {
      header: 'ยอดสุทธิ',
      align: 'right',
      width: '8rem',
      render: (item) => {
        const total = (item.repair_items || []).reduce((s: number, l: any) => s + (l.quantity * (l.unit_cost || 0)), 0) * (1 + (item.vat_rate / 100));
        return (
          <BodyText as="div" className="font-semibold text-gray-950 tabular-nums text-lg">
            {total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
          </BodyText>
        );
      }
    },
    {
      header: 'เครื่องมือ',
      align: 'center',
      width: '8rem',
      render: (item) => {
        const isInactive = item.current_status === 'cancelled';
        return (
          <div className="flex justify-center gap-3">
            {isInactive ? (
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                className="w-10 h-10 rounded-2xl flex items-center justify-center bg-slate-600 text-white shadow-lg shadow-slate-200 hover:bg-slate-700 hover:scale-105 transition-all active:scale-90 group/btn"
                title="ดูข้อมูล"
              >
                <FaMagnifyingGlass className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              </button>
            ) : (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                  className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white border border-gray-100 shadow-sm hover:bg-blue-50 hover:border-blue-100 transition-all active:scale-90 group/btn"
                  title="แก้ไขข้อมูล"
                >
                  <TbPencil className="w-5 h-5 text-blue-600 group-hover/btn:scale-110 transition-transform" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onCancelRequest(item.id, ''); }}
                  className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white border border-gray-100 shadow-sm hover:bg-red-600 hover:border-red-600 transition-all active:scale-90 group/btn shadow-red-50"
                  title="ยกเลิกรายการ"
                >
                  <TbBan className="w-5 h-5 text-red-600 group-hover/btn:text-white group-hover/btn:scale-110 transition-all" />
                </button>
              </>
            )}
          </div>
        );
      }
    }
  ];

  return (
    <DashboardMainTable
      title={title}
      subtitle={subtitle}
      icon={Icon}
      searchConfig={searchConfig}
      dateFilter={dateFilter}
      headerActions={headerActions}
      columns={columns}
      data={paginatedItems}
      rowClassName={(item) => item.current_status === 'cancelled' ? 'opacity-60 bg-red-50/10 grayscale-[0.2]' : ''}
      pagination={{
        currentPage,
        totalItems,
        pageSize,
        onPageChange,
        onPageSizeChange
      }}
    />
  );
};

export default RepairMainTable;
