import { TbPhone, TbArrowRight } from 'react-icons/tb';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { formatDate } from '@/utils/format';
import type { ProductSalesRequest } from '../../types';

interface RequestMobileCardProps {
  item: ProductSalesRequest;
  onSelect: (item: ProductSalesRequest) => void;
}

export const RequestMobileCard = ({ item, onSelect }: RequestMobileCardProps) => (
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
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-normal text-amber-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
          ใหม่
        </span>
      </div>
      <BodyText as="span" className="text-xs text-gray-400 whitespace-nowrap shrink-0">
        {formatDate(item.requestDate)}
      </BodyText>
    </div>

    <SectionTitle as="p" className="text-sm text-gray-900 truncate mb-0.5">
      {item.customerName}
    </SectionTitle>
    <BodyText as="p" className="text-xs text-gray-500 truncate mb-2">{item.shopName}</BodyText>

    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      <BodyText as="span" className="flex items-center gap-1 text-xs text-gray-500">
        <TbPhone size={11} />
        {item.phone}
      </BodyText>
      <BodyText as="span" className="text-xs font-medium text-emerald-600">
        ฿{item.requestAmount.toLocaleString()}
      </BodyText>
      <BodyText as="span" className="text-xs text-gray-400 truncate">{item.branch}</BodyText>
    </div>

    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-gray-100">
      <BodyText as="span" className="text-xs text-gray-500 truncate">{item.productType}</BodyText>
      <TbArrowRight size={16} className="text-gray-300 group-hover:text-primary-400 transition-colors shrink-0" />
    </div>
  </div>
);
