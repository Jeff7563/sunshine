import { TbTools } from 'react-icons/tb'
import PageHeader from '@/components/layout/PageHeader'

interface FinancePlaceholderPageProps {
  title: string
  description?: string
}

export const FinancePlaceholderPage = ({
  title,
  description = 'หน้านี้อยู่ระหว่างพัฒนา',
}: FinancePlaceholderPageProps) => (
  <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-[60vh]">
    <div className="max-w-[1600px] mx-auto">
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 shadow-sm">
        <PageHeader
          icon={TbTools}
          title={title}
          breadcrumbs={[{ label: 'การเงิน' }, { label: title, active: true }]}
        />
        <p className="mt-6 text-sm text-slate-500">{description}</p>
      </div>
    </div>
  </div>
)
