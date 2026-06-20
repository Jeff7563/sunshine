
export const getCategoryBadgeStyle = (categoryId: string) => {
  switch (categoryId) {
    // Stock/Inquiry categories
    case 'receive': return 'bg-amber-50 text-amber-600 border-amber-100';
    case 'inventory': return 'bg-blue-50 text-blue-600 border-blue-100';
    case 'transfer': return 'bg-purple-50 text-purple-600 border-purple-100';
    case 'audit': return 'bg-rose-50 text-rose-600 border-rose-100';
    
    // Dashboard categories
    case 'stock': return 'bg-blue-50 text-blue-600 border-blue-100';
    case 'sell': return 'bg-amber-50 text-amber-600 border-amber-100';
    case 'premium': return 'bg-purple-50 text-purple-600 border-purple-100';
    
    default: return 'bg-slate-50 text-slate-600 border-slate-200';
  }
};
