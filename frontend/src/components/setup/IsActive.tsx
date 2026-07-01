import { BodyText } from '@/components';

interface IsActiveProps {
  value: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}

const IsActive = ({ value, onChange, label = 'สถานะการใช้งาน' }: IsActiveProps) => {
  return (
    <div className="flex items-center gap-3">
      <BodyText as="label" className="block text-sm font-medium text-gray-700">{label}</BodyText>
      <div
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-6 w-11 cursor-pointer items-center rounded-full transition-colors duration-200 ${
          value ? 'bg-primary-500' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition duration-200 ${
            value ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </div>
      <BodyText as="span" className={`text-sm font-medium ${value ? 'text-primary-500' : 'text-gray-400'}`}>
        {value ? 'เปิดใช้งาน' : 'ปิดใช้งาน'}
      </BodyText>
    </div>
  );
};

export default IsActive;
