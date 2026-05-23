import { FaPlus } from 'react-icons/fa6';
import Button from '@/components/Button'; 

interface SetupAddButtonProps {
  onClick: () => void;
  label?: string;
}

const SetupAddButton = ({ onClick, label = 'เพิ่มข้อมูล' }: SetupAddButtonProps) => (
  <Button
    variant="primary"       
    size="lg"              
    icon={FaPlus}          
    iconPosition="left"    
    onClick={onClick}
    className="rounded-xl active:scale-95 transition-all shadow-sm" 
  >
    {label}
  </Button>
);

export default SetupAddButton;