import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import FormInput from './FormInput';

interface RHFFormInputProps {
  name: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  type?: 'text' | 'number' | 'email' | 'tel' | 'textarea' | 'date' | 'time' | 'password' | 'select';
  disabled?: boolean;
  readOnly?: boolean;
  rows?: number;
  options?: Array<{ value: string | number; label: string }>;
  allowDigitsOnly?: boolean;
  maxLength?: number;
  allowNoThai?: boolean;
  dateYearMode?: 'be' | 'ce';
  onAdd?: () => void;
}

const RHFFormInput = ({ name, ...props }: RHFFormInputProps) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FormInput
          {...props}
          value={field.value !== undefined && field.value !== null ? field.value : ''}
          onChange={field.onChange}
          error={error?.message}
        />
      )}
    />
  );
};

export default RHFFormInput;
