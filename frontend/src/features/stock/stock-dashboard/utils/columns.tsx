import { StatusBadge } from '@/components/data-display';
import { formatDate } from '@/features/stock/utils/formatDate';
import type { StockDashboardCase } from '../types';

export const formatVehicleType = (type: StockDashboardCase['vehicleType']) => (type === 'new' ? 'ใหม่' : 'มือสอง');
export const formatVehicleCondition = (condition: StockDashboardCase['vehicleCondition']) => (condition === 'new' ? 'ใหม่' : 'เก่า');

export const getStockDashboardColumns = (onAction: (item: StockDashboardCase) => void) => [
  {
    header: 'เลขที่เอกสาร',
    key: 'documentNo',
    width: '12%',
    render: (item: StockDashboardCase) => <span className="font-semibold text-gray-900">{item.documentNo}</span>,
  },
  {
    header: 'ประเภท',
    key: 'documentType',
    width: '12%',
    align: 'center',
    render: (item: StockDashboardCase) => <span className="text-sm font-semibold text-slate-700">{item.documentType}</span>,
  },
  {
    header: 'วันที่',
    key: 'date',
    width: '10%',
    align: 'center',
    render: (item: StockDashboardCase) => <span className="text-sm text-gray-700">{formatDate(item.date)}</span>,
  },
  {
    header: 'สาขา',
    key: 'branch',
    width: '10%',
    render: (item: StockDashboardCase) => <span className="text-sm text-gray-700">{item.branch}</span>,
  },
  {
    header: 'เลขตัวถัง',
    key: 'chassisNo',
    width: '12%',
    render: (item: StockDashboardCase) => <span className="text-sm font-semibold text-slate-800">{item.chassisNo}</span>,
  },
  {
    header: 'ทะเบียนรถ',
    key: 'licensePlate',
    width: '10%',
    render: (item: StockDashboardCase) => <span className="text-sm text-gray-600">{item.licensePlate || '-'}</span>,
  },
  {
    header: 'คลังสินค้าต้นทาง',
    key: 'sourceWarehouse',
    width: '12%',
    render: (item: StockDashboardCase) => <span className="text-sm text-gray-600">{item.sourceWarehouse || '-'}</span>,
  },
  {
    header: 'คลังสินค้าปลายทาง',
    key: 'destinationWarehouse',
    width: '12%',
    render: (item: StockDashboardCase) => <span className="text-sm text-gray-600">{item.destinationWarehouse || '-'}</span>,
  },
  {
    header: 'สถานะ',
    key: 'status',
    width: '10%',
    align: 'center',
    render: (item: StockDashboardCase) => <StatusBadge status={item.status} />,
  },
];
