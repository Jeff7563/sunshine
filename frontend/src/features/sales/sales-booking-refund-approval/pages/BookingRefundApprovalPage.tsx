import { TbCheck } from 'react-icons/tb';
import { PageTitle } from '@/components/data-display/Typography';
import Swal from 'sweetalert2';
import { useBookingRefundApproval } from '../hooks/useBookingRefundApproval';
import { BookingRefundApprovalList } from '../components/BookingRefundApprovalList';

export const BookingRefundApprovalPage = () => {
  const { 
    filteredItems, 
    searchTerm, 
    setSearchTerm, 
    statusFilter, 
    setStatusFilter, 
    updateApproval 
  } = useBookingRefundApproval();

  const handleApprove = (id: string, newStatus: any, remarks?: string) => {
    let title = '';
    let confirmText = '';
    let icon: 'success' | 'warning' | 'info' = 'warning';

    if (newStatus === 'approved') {
      title = 'ยืนยันการอนุมัติ?';
      confirmText = 'อนุมัติรายการ';
      icon = 'success';
    } else if (newStatus === 'rejected') {
      title = 'ยืนยันการไม่อนุมัติ?';
      confirmText = 'ไม่อนุมัติ';
    } else if (newStatus === 'adjusted') {
      title = 'ปรับปรุงเป็นรายได้อื่น?';
      confirmText = 'ยืนยันการปรับปรุง';
      icon = 'info';
    }

    Swal.fire({
      title,
      text: "คุณไม่สามารถย้อนกลับได้หลังจากเปลี่ยนสถานะแล้ว",
      icon,
      showCancelButton: true,
      confirmButtonColor: newStatus === 'rejected' ? '#d33' : '#3085d6',
      cancelButtonColor: '#aaa',
      confirmButtonText: confirmText,
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        updateApproval(id, newStatus, remarks);
        Swal.fire('สำเร็จ!', 'เปลี่ยนสถานะเรียบร้อยแล้ว', 'success');
      }
    });
  };

  return (
    <div className="relative min-h-0 h-full p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-primary-50 rounded-lg border border-primary-100 text-primary-500 shadow-sm">
          <TbCheck size={22} />
        </div>
        <div>
          <PageTitle>อนุมัติคืนเงินมัดจำ</PageTitle>
        </div>
      </div>
      <BookingRefundApprovalList
        filteredItems={filteredItems}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        onApprove={handleApprove}
      />
    </div>
  );
};

export default BookingRefundApprovalPage;
