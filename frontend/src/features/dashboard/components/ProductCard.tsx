import { SectionTitle } from '@/components';
import React, { ReactNode } from 'react';

export interface ProductSpec {
  icon?: ReactNode;
  label?: string;
  value: string | ReactNode;
}

export interface ProductCardProps {
  category: 'moto' | 'parts' | 'giveaway';
  title: string;
  stockText: string;
  stockStyle?: string; // e.g. 'bg-zinc-100 text-zinc-600'
  description: string;
  specs: ProductSpec[];
  bonusLabel: string;
  bonusValue: string;
  tags: ReactNode;
  svgGraphic: ReactNode;
  onAdd: () => void;
  onInfo: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  category: _category,
  title,
  stockText,
  stockStyle = 'bg-zinc-100 text-zinc-600',
  description,
  specs,
  bonusLabel,
  bonusValue,
  tags,
  svgGraphic,
  onAdd,
  onInfo
}) => {
  return (
    <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden group hover:border-primary-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full">
      <div>
        <div className="relative bg-zinc-50 p-6 flex items-center justify-center min-h-[220px]">
          {/* Status Tags */}
          <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-10">
            {tags}
          </div>
          
          {/* Mock Product Graphic (SVG) */}
          <div className="z-0">
            {svgGraphic}
          </div>
        </div>
        
        <div className="p-6">
          <div className="flex justify-between items-start mb-2 gap-2">
            <SectionTitle as="h3" className="text-lg font-black text-zinc-900 group-hover:text-primary-500 transition-colors">
              {title}
            </SectionTitle>
            <span className={`text-xs px-2 py-1 rounded font-semibold whitespace-nowrap ${stockStyle}`}>
              {stockText}
            </span>
          </div>
          <p className="text-xs text-zinc-500 mb-4 h-8 line-clamp-2">{description}</p>

          {/* Key Spec list */}
          <div className="grid grid-cols-2 gap-2 py-3 border-y border-zinc-100 text-xs text-zinc-600 min-h-[70px]">
            {specs.map((spec, index) => (
              <span key={index} className="flex items-center gap-1.5">
                {spec.icon && <span className="text-primary-500 shrink-0">{spec.icon}</span>}
                <span className="truncate">
                  {spec.label && <span className="mr-1">{spec.label}:</span>}
                  <strong className={spec.label ? "text-zinc-900" : ""}>{spec.value}</strong>
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
      
      {/* Bottom action / details */}
      <div className="p-6 pt-0 mt-auto">
        <div className="bg-zinc-50 p-3 rounded-xl mb-4 flex items-center justify-between text-xs">
          <span className="text-zinc-500 font-semibold">{bonusLabel}:</span>
          <span className="text-primary-500 font-bold ml-2 text-right">{bonusValue}</span>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onAdd}
            className="flex-1 py-2.5 bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md"
          >
            <i className="fa-solid fa-plus"></i> เพิ่มลงใบเช็คราคา
          </button>
          <button 
            onClick={onInfo}
            className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 p-2.5 rounded-xl transition-all"
          >
            <i className="fa-solid fa-circle-info"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
