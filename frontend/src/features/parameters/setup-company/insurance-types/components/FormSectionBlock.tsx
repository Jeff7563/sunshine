import type { ReactNode } from "react";
import { SectionTitle } from "@/components";
import { FORM_GRID } from '@/regionAPI/parameters/constants/setup-company/insurance-types/constants';

interface FormSectionBlockProps {
  title: string;
  children: ReactNode;
  className?: string;
}

const FormSectionBlock = ({
  title,
  children,
  className = FORM_GRID,
}: FormSectionBlockProps) => (
  <div className="mb-6 pb-4 border-b border-gray-200">
    <SectionTitle
      as="h3"
      className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2"
    >
      <span className="w-1 h-5 bg-primary-500 rounded-full" />
      {title}
    </SectionTitle>
    <div className={className}>{children}</div>
  </div>
);

export default FormSectionBlock;
