import { TbPhone, TbArrowRight, TbEye } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { formatDate } from '@/utils/core/format';
import type { ProductSalesRequest } from '@/regionAPI/sl/sl_checker_site_visit/types';
import { StatusBadge } from '../../components';

interface RequestMobileCardProps {
  item: ProductSalesRequest;
  onSelect: (item: ProductSalesRequest) => void;
  onView?: (item: ProductSalesRequest) => void;
}

export const RequestMobileCard = ({ item, onSelect, onView }: RequestMobileCardProps) => (
  <div
    onClick={() => onSelect(item)}
    className="group bg-white border border-gray-200 rounded-xl p-4 cursor-pointer
               hover:border-primary-300 hover:shadow-md transition-all duration-200"
  >
    <div className="flex items-start justify-between gap-2 mb-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <BodyText as="span" className="text-xs font-medium text-primary-600 bg-primary-50 border border-primary-100 px-2 py-0.5 rounded-md">
          {item.requestNo}
        </BodyText>
        <StatusBadge status={item.status} />
      </div>
      <BodyText as="span" className="text-xs text-gray-400 whitespace-nowrap shrink-0">
        {formatDate(item.requestDate)}
      </BodyText>
    </div>

    <SectionTitle
      as="p"
      className={`text-sm text-gray-900 truncate ${item.shopName ? 'mb-0.5' : 'mb-2'}`}
    >
      {item.customerName}
    </SectionTitle>
    {item.shopName ? (
      <BodyText as="p" className="text-xs text-gray-500 truncate mb-2">{item.shopName}</BodyText>
    ) : null}

    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <BodyText as="span" className="flex items-center gap-1 text-xs text-gray-500">
        <TbPhone size={11} />
        {item.phone}
      </BodyText>
      <BodyText as="span" className="text-xs font-medium text-emerald-600">
        ฿{item.DownPayment.toLocaleString()}
      </BodyText>
      <BodyText as="span" className="text-xs font-medium text-gray-600">
        คะแนน: {item.customerScore !== undefined ? item.customerScore : '-'}
      </BodyText>
      <BodyText as="span" className="text-xs text-gray-400 truncate">{item.branch}</BodyText>
    </div>

    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100">
      <BodyText as="span" className="text-xs text-gray-500 truncate">{item.saleType}</BodyText>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onView?.(item);
          }}
          className="p-1.5 rounded-lg bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100 active:scale-95"
          title="ดูใบคำขอ"
        >
          <TbEye size={15} />
        </button>
        <div className="ml-1 flex items-center gap-1 text-xs font-normal text-primary-600">
          ประเมิน
          <TbArrowRight size={16} className="text-gray-300 group-hover:text-primary-400 transition-colors shrink-0" />
        </div>
      </div>
    </div>
  </div>
);
