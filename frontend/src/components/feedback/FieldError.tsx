
//// Field Error Component
//// ใช้สำหรับแสดงข้อความผิดพลาดของฟิลด์
//// รองรับ:
//// - แสดงข้อความผิดพลาด
//// - รองรับการปรับแต่ง className
//// เหมาะสำหรับ:
//// - ฟอร์มต่าง ๆ ในระบบ
//// - ข้อความแจ้งเตือนเมื่อมีการกรอกข้อมูลผิดพลาด

interface FieldErrorProps {
  message?: string;
  className?: string;
}

const FieldError = ({ message, className = "mt-1" }: FieldErrorProps) => {
  if (!message) return null;

  return <p className={`text-xs text-red-600 ${className}`}>{message}</p>;
};

export default FieldError;