import React from 'react';

interface FormSectionProps {
  id?: string;
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
}

const FormSection = ({ id, title, icon: Icon, children, className = '' }: FormSectionProps) => {
  return (
    <section id={id} className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
      <div className="p-6 border-b border-gray-50 bg-gray-50/50">
        <h3 className="font-bold flex items-center gap-2">
          {Icon && <Icon className="text-accent-500 w-4 h-4" />}
          {title}
        </h3>
      </div>
      <div className="p-8">
        {children}
      </div>
    </section>
  );
};

export default FormSection;
