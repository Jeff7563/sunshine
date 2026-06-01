import FormInput from '../../../shared/components/FormInput';

interface CustomerProfileFormInputProps {
    label: string;
    placeholder?: string;
    value: string | number | '';
    onChange: (value: string | number) => void;
    required?: boolean;
    type?: 'text' | 'number' | 'email' | 'tel' | 'textarea';
    disabled?: boolean;
    rows?: number;
    allowDigitsOnly?: boolean;
    maxLength?: number;
}

const CustomerProfileFormInput = ({
    label,
    placeholder,
    value,
    onChange,
    required = false,
    type = 'text',
    disabled = false,
    rows = 1,
    allowDigitsOnly = false,
    maxLength,
}: CustomerProfileFormInputProps) => {
    return (
        <FormInput
            label={label}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            required={required}
            type={type}
            disabled={disabled}
            rows={rows}
            allowDigitsOnly={allowDigitsOnly}
            maxLength={maxLength}
        />
    );
};

export default CustomerProfileFormInput;