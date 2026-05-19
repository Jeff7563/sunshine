import AddDataButton from "@/features/parameters/shared/components/AddDataButton";

interface SetupAddButtonProps {
  onClick: () => void;
  label?: string;
}

const SetupAddButton = ({ onClick, label = "เพิ่มข้อมูล" }: SetupAddButtonProps) => (
  <AddDataButton onClick={onClick} label={label} />
);

export default SetupAddButton;
