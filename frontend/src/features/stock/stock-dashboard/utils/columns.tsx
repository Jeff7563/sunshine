import { StatusBadge } from '@/components/data-display';
import { formatDate } from '@/features/stock/utils/formatDate';
import type { StockDashboardCase } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

export const formatVehicleType = (type: StockDashboardCase['vehicleType']) => (type === 'new' ? 'ใหม่' : 'มือสอง');
export const formatVehicleCondition = (condition: StockDashboardCase['vehicleCondition']) => (condition === 'new' ? 'ใหม่' : 'เก่า');

export const getStockDashboardColumns = (onAction: (item: StockDashboardCase) => void) => [
  {
    header: 'เลขที่เอกสาร',
    key: 'documentNo',
    width: '12%',
    render: (item: StockDashboardCase) => <BodyText as="span" className="font-semibold text-gray-900">{item.documentNo}</BodyText>,
  },
  {
    header: 'ประเภท',
    key: 'documentType',
    width: '12%',
    align: 'center',
    render: (item: StockDashboardCase) => <BodyText as="span" className="text-sm font-semibold text-slate-700">{item.documentType}</BodyText>,
  },
  {
    header: 'วันที่',
    key: 'date',
    width: '10%',
    align: 'center',
    render: (item: StockDashboardCase) => <BodyText as="span" className="text-sm text-gray-700">{formatDate(item.date)}</BodyText>,
  },
  {
    header: 'สาขา',
    key: 'branch',
    width: '10%',
    render: (item: StockDashboardCase) => <BodyText as="span" className="text-sm text-gray-700">{item.branch}</BodyText>,
  },
  {
    header: 'เลขตัวถัง',
    key: 'chassisNo',
    width: '12%',
    render: (item: StockDashboardCase) => <BodyText as="span" className="text-sm font-semibold text-slate-800">{item.chassisNo}</BodyText>,
  },
  {
    header: 'ทะเบียนรถ',
    key: 'licensePlate',
    width: '10%',
    render: (item: StockDashboardCase) => <BodyText as="span" className="text-sm text-gray-600">{item.licensePlate || '-'}</BodyText>,
  },
  {
    header: 'คลังสินค้าต้นทาง',
    key: 'sourceWarehouse',
    width: '12%',
    render: (item: StockDashboardCase) => <BodyText as="span" className="text-sm text-gray-600">{item.sourceWarehouse || '-'}</BodyText>,
  },
  {
    header: 'คลังสินค้าปลายทาง',
    key: 'destinationWarehouse',
    width: '12%',
    render: (item: StockDashboardCase) => <BodyText as="span" className="text-sm text-gray-600">{item.destinationWarehouse || '-'}</BodyText>,
  },
  {
    header: 'สถานะ',
    key: 'status',
    width: '10%',
    align: 'center',
    render: (item: StockDashboardCase) => <StatusBadge status={item.status} />,
  },
];
