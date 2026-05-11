import React from 'react';

import { SummaryCard } from '../../components';
import { TbArrowsTransferDown, TbCircleCheck, TbClock, TbTruck } from 'react-icons/tb';

interface TransferSummaryCardsProps {
  items: any[];
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  userName: string;
}

const TransferSummaryCards = ({ items, statusFilter, setStatusFilter, userName }: TransferSummaryCardsProps) => {
  const cards = [
    { label: 'รายการโอนทั้งหมด', value: items.length, unit: 'รายการ', color: 'orange' as const, icon: TbArrowsTransferDown, status: 'all' },
    { label: 'รายการที่สำเร็จ', value: items.filter(i => i.status === 'completed').length, unit: 'รายการ', color: 'emerald' as const, icon: TbCircleCheck, status: 'completed' },
    { label: 'รอดำเนินการ/อนุมัติ', value: items.filter(i => i.status === 'pending').length, unit: 'รายการ', color: 'amber' as const, icon: TbClock, status: 'pending' },
    // ✅ [FIXED P0-recheck] color 'slate' ไม่มีใน SummaryCardProps → TS2322, ใช้ 'gray' แทน
    { label: 'จำนวนรถรวม', value: items.reduce((acc, i) => acc + (i.vehicles?.length || 0), 0), unit: 'คัน', color: 'gray' as const, icon: TbTruck, status: 'none' },
  ];

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {cards.map((card, i) => (
        <SummaryCard 
          key={i} 
          icon={card.icon}
          label={card.label}
          value={card.value}
          unit={card.unit}
          color={card.color}
          isActive={statusFilter === card.status}
          onClick={card.status !== 'none' ? () => setStatusFilter(card.status) : undefined}
        />
      ))}
    </section>
  );
};

export default TransferSummaryCards;
