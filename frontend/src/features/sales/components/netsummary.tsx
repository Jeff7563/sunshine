// ไฟล์: netsummary.tsx
// คำอธิบาย: แสดงสรุปกำไร/ขาดทุนสุทธิ (Net P&L)
// - แสดงผลต่างระหว่างรายได้และต้นทุนพร้อมสถานะกำไร/ขาดทุน

import { fmt } from './mrr_utils';

interface NetSummaryProps {
    totalCost: number;
    totalIncome: number;
    netPL: number;
}

export function NetSummary({ totalCost, totalIncome, netPL }: Readonly<NetSummaryProps>) {
    const isProfit = netPL >= 0;

    return (
        <section className={`rounded-2xl border p-6 flex items-center justify-between gap-4 flex-wrap ${isProfit ? 'bg-primary-50 border-primary-200' : 'bg-rose-50 border-rose-200'}`}>
            <div>
                <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">สรุปกำไร/ขาดทุน (รวม / ส่วนต่าง)</p>
                <p className="text-sm text-gray-500 mt-1">
                    รายได้รวม <span className="font-bold text-primary-600">{fmt(totalIncome)}</span>
                    {' '}– ต้นทุนรวม <span className="font-bold text-rose-600">{fmt(totalCost)}</span>
                </p>
            </div>
            <div className="text-right">
                <p className={`text-4xl font-black tabular-nums ${isProfit ? 'text-primary-600' : 'text-rose-600'}`}>
                    {isProfit ? '+' : ''}{fmt(netPL)}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">สถานะผลประกอบการ</p>
            </div>
        </section>
    );
}
