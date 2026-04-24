import { useState } from 'react';
import { TbChecklist } from 'react-icons/tb';
import { FaCheck, FaXmark } from 'react-icons/fa6';
import Swal from 'sweetalert2';
import { PageHeader } from '../../components';

interface ApprovalItem {
  id: number;
  approval_no: string;
  transfer_date: string;
  transfer_no: string;
  dispatch_branch_name: string;
  receiving_branch_name: string;
  to_warehouse_name: string;
  sender_staff_name: string;
  vehicle_count: number;
  approved_status: 'pending' | 'approved' | 'rejected';
}

const mockItems: ApprovalItem[] = [
  { id: 1, approval_no: 'APP-6904-001', transfer_date: '2026-04-20', transfer_no: '01TS-260400001', dispatch_branch_name: 'สาขาหาดใหญ่', receiving_branch_name: 'สำนักงานใหญ่', to_warehouse_name: 'คลังกลาง สนญ.', sender_staff_name: 'สมชาย ใจดี', vehicle_count: 3, approved_status: 'pending' },
  { id: 2, approval_no: 'APP-6904-002', transfer_date: '2026-04-18', transfer_no: '01TS-260400002', dispatch_branch_name: 'สาขาสุราษฎร์ธานี', receiving_branch_name: 'สาขาหาดใหญ่', to_warehouse_name: 'คลังโชว์รูม', sender_staff_name: 'วิชัย แสนดี', vehicle_count: 1, approved_status: 'pending' },
  { id: 3, approval_no: 'APP-6904-003', transfer_date: '2026-04-15', transfer_no: '01TS-260400003', dispatch_branch_name: 'สำนักงานใหญ่', receiving_branch_name: 'สาขาสุราษฎร์ธานี', to_warehouse_name: 'คลังกลาง', sender_staff_name: 'อนุชา มานะ', vehicle_count: 5, approved_status: 'approved' },
];

const TransferApprovalPage = () => {
  const [items, setItems] = useState<ApprovalItem[]>(mockItems);

  const handleApprove = async (item: ApprovalItem) => {
    const result = await Swal.fire({
      title: 'ยืนยันอนุมัติ',
      text: `อนุมัติการโอนย้าย ${item.transfer_no} จาก ${item.dispatch_branch_name} ไป ${item.receiving_branch_name}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'อนุมัติ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#22c55e',
      cancelButtonColor: '#6b7280',
    });
    if (result.isConfirmed) {
      setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, approved_status: 'approved' } : i));
      void Swal.fire({ icon: 'success', title: 'อนุมัติสำเร็จ', confirmButtonColor: '#6366f1' });
    }
  };

  const handleReject = async (item: ApprovalItem) => {
    const result = await Swal.fire({
      title: 'ปฏิเสธการโอนย้าย',
      text: 'กรุณาระบุเหตุผลที่ปฏิเสธ',
      input: 'textarea',
      inputPlaceholder: 'เหตุผลที่ปฏิเสธ...',
      showCancelButton: true,
      confirmButtonText: 'ยืนยันปฏิเสธ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      inputValidator: (value) => {
        if (!value || !value.trim()) return 'กรุณาระบุเหตุผล';
        return null;
      },
    });
    if (result.isConfirmed) {
      setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, approved_status: 'rejected' } : i));
      console.log('Rejected transfer:', item.transfer_no, 'Reason:', result.value);
      void Swal.fire({ icon: 'success', title: 'ปฏิเสธสำเร็จ', confirmButtonColor: '#6366f1' });
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">อนุมัติแล้ว</span>;
      case 'rejected': return <span className="px-3 py-1 bg-red-100 text-red-500 rounded-full text-xs font-bold">ปฏิเสธ</span>;
      case 'pending': return <span className="px-3 py-1 bg-yellow-100 text-yellow-600 rounded-full text-xs font-bold">รออนุมัติ</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbChecklist}
        title="อนุมัติโอนย้าย (ข้ามสาขา)"
        breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'การโอนย้ายสต็อก' }, { label: 'อนุมัติโอนย้าย', active: true }]}
      />

      <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold text-gray-700">รายการรออนุมัติ</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-bold">เลขที่อนุมัติ</th>
                <th className="px-4 py-3 font-bold">วันที่โอน</th>
                <th className="px-4 py-3 font-bold">เลขที่โอนย้าย</th>
                <th className="px-4 py-3 font-bold">สาขาต้นทาง</th>
                <th className="px-4 py-3 font-bold">สาขาปลายทาง</th>
                <th className="px-4 py-3 font-bold">คลังปลายทาง</th>
                <th className="px-4 py-3 font-bold">ผู้โอน</th>
                <th className="px-4 py-3 font-bold text-center">จำนวน</th>
                <th className="px-4 py-3 font-bold text-center">สถานะ</th>
                <th className="px-4 py-3 font-bold text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">ไม่มีรายการรออนุมัติ</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{item.approval_no}</td>
                    <td className="px-4 py-3 text-gray-600">{item.transfer_date}</td>
                    <td className="px-4 py-3 text-gray-600">{item.transfer_no}</td>
                    <td className="px-4 py-3 text-gray-600">{item.dispatch_branch_name}</td>
                    <td className="px-4 py-3 text-gray-600">{item.receiving_branch_name}</td>
                    <td className="px-4 py-3 text-gray-600">{item.to_warehouse_name}</td>
                    <td className="px-4 py-3 text-gray-600">{item.sender_staff_name}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">{item.vehicle_count} คัน</span>
                    </td>
                    <td className="px-4 py-3 text-center">{statusBadge(item.approved_status)}</td>
                    <td className="px-4 py-3 text-right">
                      {item.approved_status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleApprove(item)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-green-50 text-green-600 hover:bg-green-100 transition-all" title="อนุมัติ">
                            <FaCheck className="w-3 h-3" />
                          </button>
                          <button onClick={() => handleReject(item)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100 transition-all" title="ปฏิเสธ">
                            <FaXmark className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default TransferApprovalPage;
