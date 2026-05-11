import React from 'react';
import { TbBox, TbAlertTriangle, TbActivity, TbSum } from 'react-icons/tb';
import { GiftStockItem } from '../stock/constants';
import SummaryCard from '../../../../stock/components/SummaryCard';

interface GiftSpareSummaryCardsProps {
    items: GiftStockItem[];
}

const GiftSpareSummaryCards: React.FC<GiftSpareSummaryCardsProps> = ({ items }) => {
    const totalItems = items.length;
    const totalStock = items.reduce((sum, item) => sum + item.stock, 0);
    const totalValue = items.reduce((sum, item) => sum + (item.stock * item.unitPrice), 0);
    const lowStockCount = items.filter(item => item.stock <= 5 && item.recommendation !== 'discontinued').length;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <SummaryCard
                icon={TbSum}
                label="จำนวนรายการทั้งหมด"
                value={totalItems}
                unit="รายการ"
                color="blue"
            />
            <SummaryCard
                icon={TbBox}
                label="ยอดคงเหลือรวม"
                value={totalStock.toLocaleString()}
                unit="ชิ้น"
                color="orange"
            />
            <SummaryCard
                icon={TbActivity}
                label="มูลค่าสต็อกรวม"
                value={`฿${totalValue.toLocaleString()}`}
                unit=""
                color="emerald"
            />
            <SummaryCard
                icon={TbAlertTriangle}
                label="สินค้าใกล้หมด"
                value={lowStockCount}
                unit="รายการ"
                color="rose"
            />
        </div>
    );
};

export default GiftSpareSummaryCards;
