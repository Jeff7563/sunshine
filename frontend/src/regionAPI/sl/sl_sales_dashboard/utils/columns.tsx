import { OpenForSaleBadge } from '@/components/dashboard/OpenForSaleBadge';
import { SourceBadge } from '@/components/dashboard/SourceBadge';
import { CaseRowActions } from '@/components/dashboard/CaseRowActions';
import { formatDateBuddhist as formatDate } from '@/utils/core/format';
import type { SalesDashboardCase } from '../types';
import type { ColumnDefinition } from '@/components/data-display/DashboardMainTable';

export const formatVehicleType = (type: SalesDashboardCase['vehicleType']) => (type === 'new' ? 'ใหม่' : 'มือสอง');
export const formatVehicleCondition = (condition: SalesDashboardCase['vehicleCondition']) => (condition === 'new' ? 'ใหม่' : 'เก่า');

export const getSalesDashboardColumns = (onEdit: (item: SalesDashboardCase) => void, onCancel: (item: SalesDashboardCase, remark?: string) => void): ColumnDefinition<SalesDashboardCase>[] => [
  {
    header: 'เลขที่สัญญา',
    key: 'contractNo',
    width: '12%',
    render: (item: SalesDashboardCase) => <span className="font-semibold text-gray-900">{item.contractNo}</span>,
  },
  {
    header: 'เลขที่เอกสาร',
    key: 'invoiceNo',
    width: '11%',
    render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{item.invoiceNo}</span>,
  },
  {
    header: 'ประเภทเอกสาร',
    key: 'documentType',
    width: '10%',
    align: 'center',
    render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{item.documentType}</span>,
  },
  {
    header: 'วันที่',
    key: 'date',
    width: '10%',
    align: 'center',
    render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{formatDate(item.date)}</span>,
  },
  {
    header: 'สาขา',
    key: 'branch',
    width: '12%',
    render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{item.branch}</span>,
  },
  {
    header: 'ชื่อลูกค้า',
    key: 'customerName',
    width: '14%',
    render: (item: SalesDashboardCase) => <span className="text-sm text-gray-900">{item.customerName}</span>,
  },
  {
    header: 'รถ',
    key: 'vehicleType',
    width: '10%',
    align: 'center',
    render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{formatVehicleType(item.vehicleType)}</span>,
  },
  {
    header: 'สภาพรถ',
    key: 'vehicleCondition',
    width: '10%',
    align: 'center',
    render: (item: SalesDashboardCase) => <span className="text-sm text-gray-700">{formatVehicleCondition(item.vehicleCondition)}</span>,
  },
  {
    header: 'เปิดขาย',
    key: 'openForSale',
    width: '10%',
    align: 'center',
    render: (item: SalesDashboardCase) => <OpenForSaleBadge openForSale={item.openForSale} />,
  },
  {
    header: 'แหล่งที่มา',
    key: 'source',
    width: '10%',
    align: 'center',
    render: (item: SalesDashboardCase) => <SourceBadge source={item.source} />,
  },
  {
    header: 'เครื่องมือ',
    key: 'actions',
    width: '15%',
    align: 'right',
    render: (item: SalesDashboardCase) => (
      <CaseRowActions
        item={item}
        onEdit={onEdit}
        onCancel={onCancel}
      />
    ),
  },
];
