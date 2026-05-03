import React from 'react';

interface SummaryCardProps {
  label: string;
  value: number | string;
  unit: string;
  color: string;
  bg: string;
}

const SummaryCard = ({ label, value, unit, color, bg }: SummaryCardProps) => (
  <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 flex flex-col justify-center items-center text-center relative overflow-hidden group">
    <div className={`absolute top-0 right-0 w-20 h-20 ${bg} rounded-full blur-[40px] opacity-40 -translate-y-1/2 translate-x-1/2`} />
    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest relative z-10">{label}</p>
    <p className={`text-3xl font-bold mt-2 tabular-nums relative z-10 tracking-tight ${color === 'orange' ? 'text-orange-600' : color === 'gray' ? 'text-gray-700' : `text-${color}-600`}`}>
      {value}
      <span className="text-base font-bold text-gray-200 italic ml-1">{unit}</span>
    </p>
  </div>
);

interface TransferSummaryCardsProps {
  items: any[];
}

const TransferSummaryCards = ({ items }: TransferSummaryCardsProps) => {
  const cards = [
    { label: 'รายการโอนทั้งหมด', value: items.length, unit: 'รายการ', color: 'orange', bg: 'bg-orange-50' },
    { label: 'รายการที่สำเร็จ', value: items.filter(i => i.status === 'completed').length, unit: 'รายการ', color: 'emerald', bg: 'bg-emerald-50' },
    { label: 'รายการที่ค้างส่ง', value: items.filter(i => i.status !== 'completed').length, unit: 'รายการ', color: 'amber', bg: 'bg-amber-50' },
    { label: 'จำนวนรถทั้งหมด', value: items.reduce((acc, i) => acc + (i.vehicles?.length || 0), 0), unit: 'คัน', color: 'gray', bg: 'bg-gray-50' },
  ];

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {cards.map((card, i) => <SummaryCard key={i} {...card} />)}
    </section>
  );
};

export default TransferSummaryCards;
