import { useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/alerts/sweetalert';

interface UseLeaveConfirmationProps {
  shouldConfirm: boolean;
  onConfirmLeave?: () => void;
  backUrl?: string;
  customMessage?: string;
}

export const useLeaveConfirmation = ({
  shouldConfirm,
  onConfirmLeave,
  backUrl,
  customMessage = 'มีการแก้ไขที่ยังไม่ได้บันทึก คุณต้องการออกจากหน้านี้หรือไม่?',
}: UseLeaveConfirmationProps) => {
  const navigate = useNavigate();

  const handleGoBack = async () => {
    if (shouldConfirm) {
      const result = await Alert.confirm('ยืนยันการออกจากหน้าจอ', customMessage);
      if (!result.isConfirmed) return;
    }
    
    if (onConfirmLeave) {
      onConfirmLeave();
    }

    if (backUrl) {
      navigate(backUrl);
    } else {
      navigate(-1);
    }
  };

  return { handleGoBack };
};
