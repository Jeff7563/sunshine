import React, { forwardRef } from 'react';

interface FormSectionProps {
  id?: string;
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
  rightContent?: React.ReactNode;
}

const FormSection = forwardRef<HTMLDivElement, FormSectionProps>(({ id, title, icon: Icon, children, className = '', rightContent }, ref) => {
  return (
    <section id={id} ref={ref} className={`bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden ${className}`}>
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-4">
        <h3 className="text-base font-semibold text-gray-800 flex items-center gap-2">
          {Icon && (
            <span className="p-1.5 bg-primary-50 rounded-lg border border-primary-100 text-primary-500">
              <Icon className="w-4 h-4" />
            </span>
          )}
          {title}
        </h3>
        {rightContent && <div>{rightContent}</div>}
      </div>
      <div className="p-6">
        {children}
      </div>
    </section>
  );
});

FormSection.displayName = 'FormSection';

export default FormSection;
