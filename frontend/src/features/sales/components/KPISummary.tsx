// ไฟล์: KPISummary.tsx
// คำอธิบาย: แสดงการ์ดสรุป KPI เช่น ยอดรวมต้นทุน ยอดรวมรายได้ และกำไร/ขาดทุน
// - ใช้ในส่วนบนของหน้ารายงานเพื่อให้เห็นภาพรวมอย่างรวดเร็ว

import { fmt } from './mrr_utils.ts';

interface KPISummaryProps {
    totalCost: number;
    totalIncome: number;
    netPL: number;
}

export function KPISummary({ totalCost, totalIncome, netPL }: KPISummaryProps) {
    const isProfit = netPL >= 0;

    return (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest relative z-10">ต้นทุนรวม</p>
                <p className="text-3xl font-black text-rose-600 mt-2 relative z-10 tabular-nums">{fmt(totalCost)}</p>
                <p className="text-xs text-gray-400 mt-1">รวมต้นทุนทั้งหมด</p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest relative z-10">รายได้รวม</p>
                <p className="text-3xl font-black text-primary-600 mt-2 relative z-10 tabular-nums">{fmt(totalIncome)}</p>
                <p className="text-xs text-gray-400 mt-1">รวมรายได้ทั้งหมด</p>
            </div>
            <div className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center relative overflow-hidden ${isProfit ? 'border-primary-200' : 'border-rose-200'}`}>
                <div className={`absolute top-0 right-0 w-28 h-28 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2 ${isProfit ? 'bg-primary-100' : 'bg-rose-100'}`} />
                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest relative z-10">
                    {isProfit ? 'กำไรสุทธิ' : 'ขาดทุนสุทธิ'}
                </p>
                <p className={`text-3xl font-black mt-2 relative z-10 tabular-nums ${isProfit ? 'text-primary-600' : 'text-rose-600'}`}>
                    {isProfit ? '+' : ''}{fmt(netPL)}
                </p>
                <p className="text-xs text-gray-400 mt-1">สรุปกำไร/ขาดทุน</p>
            </div>
        </section>
    );
}
