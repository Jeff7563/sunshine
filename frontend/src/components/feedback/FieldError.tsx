interface FieldErrorProps {
  message?: string;
  className?: string;
}

const FieldError = ({ message, className = "mt-1" }: FieldErrorProps) => {
  if (!message) return null;

  return <p className={`text-xs text-red-600 ${className}`}>{message}</p>;
};

export default FieldError;