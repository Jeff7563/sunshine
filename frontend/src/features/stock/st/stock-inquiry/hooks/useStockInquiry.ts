import { useState } from 'react';
import type { StockInquiryItem } from '../types';

export const useStockInquiry = () => {
  const [items] = useState<StockInquiryItem[]>([]);
  const [loading] = useState(false);

  return { items, loading };
};
