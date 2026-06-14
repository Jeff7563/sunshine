import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaPencil, FaRegFileExcel } from 'react-icons/fa6';
import { TbTools, TbFileCheck, TbCurrencyBaht, TbBuildingWarehouse, TbRefresh, TbCalendarSearch, TbBan, TbSearch, TbHistory } from 'react-icons/tb';
import * as XLSX from 'xlsx';
import { DashboardMainTable, StatusBadge } from '@/components';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { VoidModal } from '../../../components';
import { Alert } from '@/utils/sweetalert';
import { useStockRepair } from '../hooks/useStockRepair';
import { useSetupBranch } from '../../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { formatDate } from '../../../utils/formatDate';
import type { StockRepairItem, RepairLineItem } from '../types';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface RepairTotals {
  cost: number;
  vat: number;
  total: number;
}

interface ExcelRepairRow {
  job_no?: string;
  chassis_no?: string;
  brand?: string;
  model?: string;
  cost?: string | number;
}

const getBadgeStatus = (status: string) => {
  if (status === 'completed' || status === 'recorded') return 'completed';
  if (status === 'pending') return 'pending';
  return 'cancelled';
};

const statusBadge = (status: string) => (
  <StatusBadge status={getBadgeStatus(status)} />
);

const RepairHistoryPage = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const { allItems, addItem, requestCancel, deleteItem, fetchItems } = useStockRepair();
  const { items: branches } = useSetupBranch();
  
  const account = auth?.account;
  const userName = account 
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';

  const [searchTerm, setSearchTerm] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');
  const [dateFilterVal, setDateFilterVal] = useState<any>({
    mode: 'all',
    from: '',
    to: ''
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [voidModalOpen, setVoidModalOpen] = useState(false);
  const [itemToVoid, setItemToVoid] = useState<StockRepairItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.arrayBuffer().then((data) => {
      try {
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) return;
        const sheet = workbook.Sheets[firstSheetName];
        if (!sheet) return;
        const json = XLSX.utils.sheet_to_json<ExcelRepairRow>(sheet);
        if (json.length === 0) return;
        const promises = json.map((row, index) => {
          const subtotal = Number(row.cost) || 0;
          return addItem({
            record_no: '', job_no: String(row.job_no || `IMP-${Date.now()}-${index}`),
            record_date: new Date().toISOString().split('T')[0] ?? '', branch_id: 1, chassis_no: String(row.chassis_no || ''),
            brand: String(row.brand || ''), model_name: String(row.model || ''), model_desc: String(row.model || ''), sub_model: '', color: '', license_plate: '', type_code: '', engine_size: '', condition: 'รถใหม่',
            staff_id: 'SYSTEM', mechanic_id: 'M001', vat_rate: 7, current_status: 'pending', created_by: 'SYSTEM', created_date: new Date().toISOString()
          }, [{ item_name: 'นำเข้าจาก Excel', quantity: 1, unit_cost: subtotal, item_vat: subtotal * 0.07, total_inc_vat: subtotal * 1.07 }]);
        });
        Promise.all(promises).then(() => {
          Alert.success(`นำเข้า ${json.length} รายการ`);
        }).catch((error) => {
          console.error(error);
          Alert.error('ข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้ทั้งหมด');
        });
      } catch (error) { console.error(error); Alert.error('ข้อผิดพลาด', 'รูปแบบไฟล์ไม่ถูกต้อง'); }
    }).catch((error) => {
      console.error(error);
      Alert.error('ข้อผิดพลาด', 'ไม่สามารถอ่านไฟล์ได้');
    });
    e.target.value = '';
  };

  const handleEdit = (row: StockRepairItem) => {
    navigate('/stock/repair', { state: { editItem: row } });
  };

  const handleCancelClick = (e: React.MouseEvent, item: StockRepairItem) => {
    e.stopPropagation();

    if (item.current_status === 'cancelled') {
      Alert.confirm('ลบรายการถาวร?', 'คุณต้องการลบรายการที่ยกเลิกแล้วออกจากระบบ?').then(r => { 
        if (r.isConfirmed) deleteItem(item.id); 
      });
      return;
    }

    setItemToVoid(item);
    setVoidModalOpen(true);
  };

  // Map local state to FilterPanel's expected SalesDashboardFilters shape
  const filters: SalesDashboardFilters = {
    searchTerm: searchTerm,
    dateFrom: dateFilterVal.from || '',
    dateTo: dateFilterVal.to || '',
    branch: branchFilter,
    documentType: 'all',
    vehicleType: 'all',
    vehicleCondition: 'all',
    source: 'all',
    status: statusFilter as any,
    openForSale: 'all'
  };

  const handleFilterChange = (changes: Partial<SalesDashboardFilters>) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.status !== undefined) setStatusFilter(changes.status as any);
    if (changes.branch !== undefined) setBranchFilter(changes.branch);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal({
        ...dateFilterVal,
        from: changes.dateFrom !== undefined ? changes.dateFrom : dateFilterVal.from,
        to: changes.dateTo !== undefined ? changes.dateTo : dateFilterVal.to,
        mode: 'custom'
      });
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setBranchFilter('all');
    setDateFilterVal({ from: null, to: null, mode: 'all' });
  };

  // Perform local filtering
  const finalFilteredItems = useMemo(() => {
    return allItems.filter(item => {
      // 1. Search term
      const sTerm = searchTerm.toLowerCase();
      const matchesSearch = (item.job_no || '').toLowerCase().includes(sTerm) ||
        (item.chassis_no || '').toLowerCase().includes(sTerm) ||
        (item.brand || '').toLowerCase().includes(sTerm) ||
        (item.model_desc || '').toLowerCase().includes(sTerm);

      // 2. Status filter
      let matchesStatus = true;
      if (statusFilter !== 'all') {
        const mappedStatus = statusFilter === 'recorded' ? 'completed' : statusFilter;
        matchesStatus = item.current_status === mappedStatus;
      }

      // 3. Date filter
      let matchesDate = true;
      if (item.record_date) {
        const rDate = item.record_date.split('T')[0] ?? '';
        if (dateFilterVal.from) {
          matchesDate = matchesDate && rDate >= dateFilterVal.from;
        }
        if (dateFilterVal.to) {
          matchesDate = matchesDate && rDate <= dateFilterVal.to;
        }
      }

      // 4. Branch filter
      let matchesBranch = true;
      if (branchFilter !== 'all') {
        const selectedBranchObj = branches.find(b => b.branch_name === branchFilter);
        if (selectedBranchObj) {
          matchesBranch = item.branch_id === selectedBranchObj.id;
        }
      }

      return matchesSearch && matchesStatus && matchesDate && matchesBranch;
    });
  }, [allItems, searchTerm, statusFilter, dateFilterVal, branchFilter, branches]);

  const totals = useMemo(() => {
    return finalFilteredItems.reduce((acc: RepairTotals, item: StockRepairItem) => {
      const subtotal = (item.repair_items || []).reduce((s: number, l: RepairLineItem) => s + (l.quantity * l.unit_cost), 0);
      return { cost: acc.cost + subtotal, vat: acc.vat + (subtotal * 0.07), total: acc.total + (subtotal * 1.07) };
    }, { cost: 0, vat: 0, total: 0 });
  }, [finalFilteredItems]);

  const paginatedItems = finalFilteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 });

  return (
    <div className="space-y-6 p-8 relative min-h-0 bg-white">
      <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".xlsx, .xls" className="hidden" />
      
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">สอบถามประวัติรถรายคัน (ประวัติซ่อม)</SectionTitle>
            <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Stock Repair History</BodyText>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">สอบถามและตรวจสอบประวัติงานซ่อมและเบิกอะไหล่รายคัน</BodyText>
        </div>
      </header>

      {/* Metric Cards */}
      <section aria-labelledby="stock-repair-summary-heading" className="space-y-4">
        <SectionTitle as="h2" id="stock-repair-summary-heading" className="sr-only">Stock repair summary</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbHistory size={20} />} title="งานซ่อมทั้งหมด" value={`${allItems.length} รายการ`} trend="งานซ่อมสะสมในระบบ" trendUp={true} />
          </div>
          <div onClick={() => setStatusFilter('all')} className={`cursor-pointer transition-all ${statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbCurrencyBaht size={20} />} title="ต้นทุนสะสม (ก่อนภาษี)" value={`${fmt(totals.cost)} บาท`} trend="ต้นทุนอะไหล่/งานซ่อมสะสม" trendUp={false} />
          </div>
          <div onClick={() => setStatusFilter('recorded')} className={`cursor-pointer transition-all ${statusFilter === 'recorded' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileCheck size={20} />} title="ยอดรวมสุทธิ (รวมภาษี)" value={`${fmt(totals.total)} บาท`} trend="ยอดรวมสุทธิสะสม" trendUp={true} />
          </div>
          <div onClick={() => setStatusFilter('cancelled')} className={`cursor-pointer transition-all ${statusFilter === 'cancelled' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBan size={20} />} title="ยกเลิกรายการ" value={`${allItems.filter(i => i.current_status === 'cancelled').length} รายการ`} trend="รายการที่ไม่ใช้งาน" trendUp={false} />
          </div>
        </div>
      </section>

      {/* Filters and Table */}
      <div className="flex flex-col gap-4">
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          hideSource={true}
          hideOpenForSale={true}
          customDocumentOptions={['ใบสั่งซ่อม', 'อื่นๆ']}
        />

        <div className="w-full">
          <section aria-labelledby="stock-repair-table-heading">
            <SectionTitle as="h2" id="stock-repair-table-heading" className="sr-only">Stock repair table</SectionTitle>
            <DashboardMainTable
              title="ประวัติงานซ่อมและเบิกอะไหล่"
              subtitle={`Total: ${finalFilteredItems.length} Jobs`}
              icon={TbTools}
              isWhiteHeader={true}
              data={paginatedItems}
              onRowClick={(item: StockRepairItem) => handleEdit(item)}
              rowClassName={(item: StockRepairItem) => 
                item.current_status === 'cancelled' 
                  ? 'bg-red-50/10 opacity-70 grayscale-[0.2]' 
                  : ''
              }
              columns={[
                { header: 'เลขที่ JOB', key: 'job_no', width: '15%', render: (item) => <BodyText as="span" className={`text-sm font-medium tracking-tight whitespace-nowrap ${item.current_status === 'cancelled' ? 'text-slate-500' : 'text-primary-600'}`}>{item.job_no}</BodyText> },
                { header: 'วันที่บันทึก', key: 'record_date', width: '12%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">{formatDate(item.record_date)}</BodyText> },
                { header: 'หมายเลขตัวถัง', key: 'chassis_no', width: '18%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-600 tracking-tight whitespace-nowrap">{item.chassis_no}</BodyText> },
                { header: 'ยี่ห้อ/รุ่น', width: '15%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 truncate max-w-[150px]">{item.brand} {item.model_desc}</BodyText> },
                { header: 'ราคา (ก่อนภาษี)', align: 'right', width: '12%', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950 whitespace-nowrap">{fmt(item.repair_items.reduce((s: number, l: RepairLineItem) => s + ((l.quantity || 1) * l.unit_cost), 0))}</BodyText> },
                { header: 'ยอดรวมสุทธิ', align: 'right', width: '12%', render: (item) => <BodyText as="span" className="text-sm font-semibold text-primary-600 whitespace-nowrap bg-primary-50 px-2.5 py-1 rounded-lg">{fmt(item.repair_items.reduce((s: number, l: RepairLineItem) => s + ((l.quantity || 1) * l.unit_cost), 0) * 1.07)}</BodyText> },
                { header: 'สถานะ', align: 'center', width: '10%', render: (item) => statusBadge(item.current_status) },
                {
                  header: 'เครื่องมือ', align: 'center', width: '10%',
                  render: (item) => (
                    <div className="flex justify-center gap-2 transition-all">
                      <button 
                        onClick={e => { e.stopPropagation(); handleEdit(item); }} 
                        className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 transition-all group/btn ${
                          item.current_status === 'pending' 
                            ? 'bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg'
                            : 'bg-slate-900 border-slate-900 text-white hover:bg-slate-700 hover:border-slate-700 shadow-md' 
                        }`}
                        title={item.current_status === 'pending' ? 'แก้ไขรายการ' : 'ดูรายละเอียด'}
                      >
                        {item.current_status === 'pending' ? (
                          <FaPencil className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        ) : (
                          <TbSearch className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        )}
                      </button>

                      {item.current_status !== 'cancelled' && (
                        <button 
                          onClick={e => handleCancelClick(e, item)} 
                          className="w-10 h-10 rounded-xl flex items-center justify-center border-2 border-gray-100 bg-white text-gray-400 hover:border-primary-400 hover:text-primary-500 hover:bg-primary-50 hover:shadow-lg transition-all group/btn"
                          title="ยกเลิกรายการ"
                        >
                          <TbBan className="w-[1.125rem] h-[1.125rem] group-hover/btn:scale-110 transition-transform" />
                        </button>
                      )}
                    </div>
                  )
                }
              ]}
              pagination={{ currentPage, totalItems: finalFilteredItems.length, pageSize, onPageChange: setCurrentPage, onPageSizeChange: s => { setPageSize(s); setCurrentPage(1); } }}
            />
          </section>
        </div>
      </div>

      <VoidModal
        open={voidModalOpen}
        onClose={() => setVoidModalOpen(false)}
        onConfirm={(reason) => {
          if (itemToVoid) {
            requestCancel(itemToVoid.id, reason);
            setVoidModalOpen(false);
            Alert.success('ยกเลิกรายการสำเร็จ');
          }
        }}
        docNo={itemToVoid?.job_no || '-'}
        docType="ใบสั่งซ่อม"
        title="ยกเลิกใบสั่งซ่อม"
        requestedBy={userName}
        voidDate={formatDate(new Date().toISOString())}
      />
    </div>
  );
};

export default RepairHistoryPage;
