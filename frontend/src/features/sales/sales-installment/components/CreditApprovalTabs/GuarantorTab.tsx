
import DataGrid, { DataGridColumn } from '../../../../../components/data-display/DataGrid';
import { Card, CardHeader } from '../../../components/SalesUI';
import { STYLES } from './constants';
import Button from '@/components/forms/Button';

export function GuarantorTab() {
  const guarantorColumns: DataGridColumn<any>[] = [
    { header: 'ลำดับ', key: 'seq', align: 'center', width: '10%' },
    { 
      header: <><span className="mr-0.5 text-red-500">*</span>รหัสผู้ค้ำ</>, 
      key: 'guarantorCode', align: 'left', width: '25%' 
    },
    { header: 'ชื่อผู้ค้ำ', key: 'fullName', align: 'left', width: '40%' },
    { 
      header: <><span className="mr-0.5 text-red-500">*</span>ความสัมพันธ์</>, 
      key: 'relation', align: 'left', width: '25%' 
    },
  ];

  const assetColumns: DataGridColumn<any>[] = [
    { header: 'ลำดับ', key: 'seq', align: 'center', width: '10%' },
    { 
      header: <><span className="mr-0.5 text-red-500">*</span>รหัสหลักทรัพย์</>, 
      key: 'assetCode', align: 'left', width: '25%' 
    },
    { header: 'รายละเอียด', key: 'details', align: 'left', width: '40%' },
    { 
      header: <><span className="mr-0.5 text-red-500">*</span>ความสัมพันธ์</>, 
      key: 'relation', align: 'left', width: '25%' 
    },
  ];

  return (
    <div className="space-y-6 bg-gray-50/40 p-6">
      <div className="flex justify-end">
        <Button variant="primary">
          สอบถามยอดค้างชำระ และรายละเอียดสัญญา
        </Button>
      </div>
      {/* ข้อมูลผู้ค้ำประกัน */}
      <Card>
        <CardHeader title="ผู้ค้ำประกัน" />
        <div className="p-5">
          <div className="flex gap-4">
            <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
              <DataGrid
                columns={guarantorColumns}
                data={[]}
                emptyMessage="ไม่มีข้อมูลผู้ค้ำประกัน"
              />
            </div>
            <div className="flex shrink-0 flex-col gap-2">
              <button className={STYLES.tableActionBtn}>ที่อยู่ผู้ค้ำ</button>
            </div>
          </div>
        </div>
      </Card>

      {/* ข้อมูลหลักทรัพย์ */}
      <Card>
        <CardHeader title="หลักทรัพย์" />
        <div className="p-5">
          <div className="flex gap-4">
            <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
              <DataGrid
                columns={assetColumns}
                data={[]}
                emptyMessage="ไม่มีข้อมูลหลักทรัพย์"
              />
            </div>
            <div className="shrink-0">
              <button className={STYLES.tableActionBtn}>รายละเอียด</button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

