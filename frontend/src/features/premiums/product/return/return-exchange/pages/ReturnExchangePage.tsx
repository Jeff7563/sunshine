/**
 * หน้า "บันทึกรับคืนสินค้าพรีเมียม / อะไหล่" (Return Exchange Page)
 * (ไฟล์ Re-export สำหรับเรียกใช้งานคอมโพเนนต์หลัก)
 */
import ErrorBoundary from '@/components/ErrorBoundary';
import ReturnExchangePage from '../components/ReturnExchangePage';

const WrappedReturnExchangePage = () => (
    <ErrorBoundary>
        <ReturnExchangePage />
    </ErrorBoundary>
);

export default WrappedReturnExchangePage;

