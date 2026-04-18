import React from 'react';

interface FormSectionProps {
  id?: string;
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
  rightContent?: React.ReactNode;
}

const FormSection = ({ id, title, icon: Icon, children, className = '', rightContent }: FormSectionProps) => {
  return (
    <section id={id} className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
      <div className="px-6 py-4 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between gap-4">
        <h3 className="font-bold flex items-center gap-2 text-gray-800">
          {Icon && <Icon className="text-orangeUKH w-4 h-4" />}
          {title}
        </h3>
        {rightContent && <div>{rightContent}</div>}
      </div>
      <div className="p-6">
        {children}
      </div>
    </section>
  );
};

export default FormSection;
