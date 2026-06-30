import { SectionTitle } from '@/components';
import { FaCar, FaFileLines, FaDollarSign, FaFilter, FaWrench, FaClipboardList } from 'react-icons/fa6';
import type { VehicleStockData } from '../types';

interface ContentTabsProps {
    vehicleData: VehicleStockData;
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

interface DataFieldProps {
    label: string;
    value: string | number;
    highlight?: boolean;
    badge?: 'success' | 'info' | 'warning' | 'error' | 'default';
}

interface DocRowProps {
    label: string;
    value: string | number;
}

const CANCELLED_STATUS = 'เธขเธเน€เธฅเธดเธ';

const DataField = ({ label, value, highlight, badge }: DataFieldProps) => {
    const getBadgeColor = (badgeType: DataFieldProps['badge']) => {
        switch (badgeType) {
            case 'success':
                return 'bg-green-100 text-green-700';
            case 'info':
                return 'bg-blue-100 text-blue-700';
            case 'warning':
                return 'bg-yellow-100 text-yellow-700';
            case 'error':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    return (
        <div className="space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
            {badge ? (
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getBadgeColor(badge)}`}>
                    {value || '-'}
                </span>
            ) : (
                <p className={`text-sm md:text-base font-medium ${highlight ? 'text-primary-500 font-bold' : 'text-gray-700'}`}>
                    {value || '-'}
                </p>
            )}
        </div>
    );
};

const DocRow = ({ label, value }: DocRowProps) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
        <span className="text-gray-500">{label}</span>
        <span className="font-semibold text-gray-800">{value || '-'}</span>
    </div>
);

const ContentTabs = ({ vehicleData, activeTab, setActiveTab }: ContentTabsProps) => {
    const activeRepairs = uiRepairData.filter(r => r.status !== CANCELLED_STATUS);
    const totalCost = activeRepairs.reduce((acc, curr) => acc + curr.cost, 0);
    const totalTax = activeRepairs.reduce((acc, curr) => acc + curr.tax, 0);
    const totalAmount = activeRepairs.reduce((acc, curr) => acc + curr.total, 0);

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="flex border-b border-slate-200 bg-slate-50">
                <button
                    onClick={() => setActiveTab('details')}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 font-bold transition-all ${
                        activeTab === 'details'
                            ? 'bg-white text-primary-600 border-t-2 border-primary-600 shadow-[0_-1px_0_0_rgba(249,115,22,1)]'
                            : 'text-slate-500 hover:bg-slate-100'
                    }`}
                >
                    <FaCar className="w-5 h-5" />
                    เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธฃเธ–
                </button>
                <button
                    onClick={() => setActiveTab('repair')}
                    className={`flex-1 flex items-center justify-center gap-2 py-4 font-bold transition-all ${
                        activeTab === 'repair'
                            ? 'bg-white text-primary-600 border-t-2 border-primary-600 shadow-[0_-1px_0_0_rgba(249,115,22,1)]'
                            : 'text-slate-500 hover:bg-slate-100'
                    }`}
                >
                    <FaWrench className="w-5 h-5" />
                    เธฃเธฒเธขเธเธฒเธฃเธเนเธญเธก
                </button>
            </div>

            <div className="p-6">
                {activeTab === 'repair' ? (
                    /* ========== เธฃเธฒเธขเธเธฒเธฃเธเนเธญเธก Tab ========== */
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2 text-slate-600">
                                <FaClipboardList className="w-4.5 h-4.5" />
                                <span className="font-semibold">เธเธฃเธฐเธงเธฑเธ•เธดเธเธฒเธฃเน€เธเนเธฒเธเนเธญเธกเธ—เธฑเนเธเธซเธกเธ”</span>
                            </div>
                        </div>

                        <div className="overflow-x-auto rounded-lg border border-slate-200">
                            <table className="w-full text-left border-collapse min-w-[1000px]">
                                <thead>
                                    <tr className="bg-slate-50 text-slate-600 uppercase text-xs font-bold border-b border-slate-200">
                                        <th className="px-4 py-3">เน€เธฅเธเธ—เธตเนเนเธ JOB</th>
                                        <th className="px-4 py-3">เธงเธฑเธเธ—เธตเน JOB</th>
                                        <th className="px-4 py-3">เธฃเธซเธฑเธชเธชเธฒเธเธฒ</th>
                                        <th className="px-4 py-3 text-right">เธกเธนเธฅเธเนเธฒเธ•เนเธเธ—เธธเธ</th>
                                        <th className="px-4 py-3 text-right">เธ เธฒเธฉเธต</th>
                                        <th className="px-4 py-3 text-right">เธขเธญเธ”เธฃเธงเธกเธ เธฒเธฉเธต</th>
                                        <th className="px-4 py-3 text-center">เธเธเธฑเธเธเธฒเธ</th>
                                        <th className="px-4 py-3 text-center">เธฃเธซเธฑเธชเธเนเธฒเธ</th>
                                        <th className="px-4 py-3 text-center">เธชเธ–เธฒเธเธฐ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {uiRepairData.map((row, idx) => (
                                        <tr
                                            key={idx}
                                            className={`hover:bg-primary-50/50 transition-colors ${row.status === 'เธขเธเน€เธฅเธดเธ' ? 'bg-red-50/30' : ''}`}
                                        >
                                            <td className="px-4 py-4 font-bold text-primary-600">{row.id}</td>
                                            <td className="px-4 py-4 text-slate-600">{row.date}</td>
                                            <td className="px-4 py-4 text-slate-500 text-sm">{row.branch}</td>
                                            <td className="px-4 py-4 text-right font-medium">
                                                {row.cost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-4 text-right text-slate-500">
                                                {row.tax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-4 text-right font-bold text-slate-800">
                                                {row.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </td>
                                            <td className="px-4 py-4 text-center text-sm">{row.staff}</td>
                                            <td className="px-4 py-4 text-center text-sm">{row.tech}</td>
                                            <td className="px-4 py-4 text-center">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
                                                        row.status === 'เธเธเธ•เธด'
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-red-100 text-red-700'
                                                    }`}
                                                >
                                                    {row.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr className="border-t-2 border-slate-900 bg-slate-900 text-white">
                                        <td colSpan={3} className="px-4 py-4 align-middle">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">
                                                    เธชเธฃเธธเธเธฃเธฒเธขเธเธฒเธฃเธเนเธญเธก
                                                </span>
                                                <span className="mt-1 text-sm font-bold text-slate-100">
                                                    เธฃเธงเธกเธ—เธฑเนเธเธชเธดเนเธ (เธชเธธเธ—เธเธด) {activeRepairs.length.toLocaleString()} เธฃเธฒเธขเธเธฒเธฃ
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4 text-right align-middle">
                                            <span className="block text-[11px] uppercase tracking-[0.2em] text-slate-400">
                                                เธกเธนเธฅเธเนเธฒเธ•เนเธเธ—เธธเธ
                                            </span>
                                            <span className="mt-1 block text-base font-bold text-slate-50">
                                                {totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-right align-middle">
                                            <span className="block text-[11px] uppercase tracking-[0.2em] text-slate-400">
                                                เธ เธฒเธฉเธต
                                            </span>
                                            <span className="mt-1 block text-base font-bold text-slate-50">
                                                {totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-right align-middle">
                                            <span className="block text-[11px] uppercase tracking-[0.2em] text-primary-300">
                                                เธขเธญเธ”เธฃเธงเธกเธ เธฒเธฉเธต
                                            </span>
                                            <span className="mt-1 block text-xl font-black text-primary-400">
                                                {totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                        </td>
                                        <td colSpan={3} className="px-4 py-4 align-middle">
                                            <div className="flex justify-end">
                                                <span className="inline-flex items-center rounded-full border border-primary-400/30 bg-primary-500/10 px-3 py-1 text-xs font-bold text-primary-200">
                                                    เนเธกเนเธฃเธงเธกเธฃเธฒเธขเธเธฒเธฃเธขเธเน€เธฅเธดเธ
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                ) : (
                    /* ========== เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธฃเธ– Tab ========== */
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Main Info Column */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Primary Details Card */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="bg-primary-50 px-6 py-4 border-b border-primary-100 flex items-center gap-2">
                                        <FaCar className="text-primary-500 w-5 h-5" />
                                        <SectionTitle className="font-bold text-primary-500">เธฃเธฒเธขเธฅเธฐเน€เธญเธตเธขเธ”เธ•เธฑเธงเธฃเธ–</SectionTitle>
                                    </div>
                                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <DataField label="เน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ" value={vehicleData.chassis} highlight />
                                        <DataField label="เน€เธฅเธเธ—เธฐเน€เธเธตเธขเธ" value={vehicleData.license} highlight />
                                        <DataField label="เน€เธฅเธเธ—เธตเนเธญเนเธฒเธเธญเธดเธ" value={vehicleData.refNo} />
                                        <DataField label="เน€เธฅเธเธเธธเธเนเธ" value={vehicleData.keyNo ?? ''} />
                                        <DataField label="เธฃเธซเธฑเธชเธฅเธนเธเธเนเธฒ" value={vehicleData.customerCode ?? ''} />
                                        <DataField label="เธเธทเนเธญเธฅเธนเธเธเนเธฒ" value={vehicleData.customer} />
                                        <DataField label="เน€เธฅเธเธ—เธตเนเธชเธฑเธเธเธฒ" value={vehicleData.contractNo ?? ''} />
                                        <DataField label="เธเธฃเธฐเน€เธ เธ—เธเธฒเธฃเธเธฒเธข" value={vehicleData.saleType ?? ''} />
                                    </div>
                                </div>

                                {/* Specifications Card */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                                        <FaFilter className="text-gray-600 w-5 h-5" />
                                        <SectionTitle className="font-bold text-gray-800">เธเธธเธ“เธฅเธฑเธเธฉเธ“เธฐเนเธฅเธฐเธชเธ–เธฒเธเธฐ</SectionTitle>
                                    </div>
                                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <DataField label="เธขเธตเนเธซเนเธญ" value={vehicleData.brand} />
                                        <DataField label="เธฃเธธเนเธ" value={vehicleData.model} />
                                        <DataField label="เธเธตเธ—เธตเนเธเธฅเธดเธ•" value={vehicleData.year} />
                                        <DataField label="เธชเธต" value={vehicleData.color} />
                                        <DataField label="เธเธเธฒเธ”" value="" />
                                        <DataField label="เนเธเธ" value="" />
                                        <DataField label="เธชเธ–เธฒเธเธฐเธเธฑเธเธเธธเธเธฑเธ" value={vehicleData.status} badge="success" />
                                        <DataField label="เธชเธ–เธฒเธเธฐเธฃเธ–" value="" />
                                        <DataField label="เธเธฅเธฑเธเธ—เธตเนเน€เธเนเธ" value={vehicleData.warehouse ?? ''} />
                                    </div>
                                </div>

                                {/* Document Info */}
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                                        <FaFileLines className="text-gray-600 w-5 h-5" />
                                        <SectionTitle className="font-bold text-gray-800">เธเนเธญเธกเธนเธฅเน€เธญเธเธชเธฒเธฃ</SectionTitle>
                                    </div>
                                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                                        <DocRow label="เน€เธฅเธเธ—เธตเนเนเธเธเธณเธเธฑเธ" value={vehicleData.invoiceNo ?? ''} />
                                        <DocRow label="เธงเธฑเธเธ—เธตเนเนเธเธเธณเธเธฑเธ" value="" />
                                        <DocRow label="เธเธฃเธดเธฉเธฑเธ—เน€เธเนเธฒเธซเธเธตเน" value={vehicleData.supplierName ?? ''} />
                                        <DocRow label="เน€เธฅเธเน€เธเธฃเธทเนเธญเธ" value={vehicleData.engineNo ?? ''} />
                                        <DocRow label="เน€เธฅเธเธ—เธตเนเนเธเธชเนเธเธเธญเธ" value={vehicleData.deliveryNo ?? ''} />
                                        <DocRow label="เธงเธฑเธเธ—เธตเนเนเธเธชเนเธเธเธญเธ" value="" />
                                    </div>
                                </div>
                            </div>

                            {/* Pricing Column */}
                            <div className="space-y-6">
                                <div className="bg-gradient-to-br from-primary-500 to-red-600 text-white rounded-2xl shadow-xl p-6">
                                    <div className="flex items-center gap-2 mb-6">
                                        <FaDollarSign className="w-6 h-6" />
                                        <SectionTitle className="text-xl font-bold">เธชเธฃเธธเธเธขเธญเธ”เน€เธเธดเธ</SectionTitle>
                                    </div>
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-end border-b border-white/20 pb-4">
                                            <span className="text-primary-100 font-medium">เธกเธนเธฅเธเนเธฒเธ•เธฑเธงเธฃเธ–</span>
                                            <div className="text-right">
                                                <span className="text-2xl font-bold">
                                                    {Number(vehicleData.price).toLocaleString()}
                                                </span>
                                                <span className="ml-2 text-xs text-primary-100">เธเธฒเธ—</span>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-end border-b border-white/20 pb-4">
                                            <span className="text-primary-100 font-medium">เธ เธฒเธฉเธต (VAT 7%)</span>
                                            <div className="text-right">
                                                <span className="text-xl font-semibold">
                                                    {Number(vehicleData.tax).toLocaleString()}
                                                </span>
                                                <span className="ml-2 text-xs text-primary-100">เธเธฒเธ—</span>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-end pt-2">
                                            <span className="text-primary-50 font-bold uppercase tracking-wider text-sm">
                                                เธฃเธงเธกเธฃเธฒเธเธฒเธ•เนเธเธ—เธธเธ
                                            </span>
                                            <div className="text-right">
                                                <span className="text-3xl font-black text-yellow-300">
                                                    {Number(vehicleData.totalCost).toLocaleString()}
                                                </span>
                                                <span className="block text-xs text-primary-100">เธชเธธเธ—เธเธด (เธฃเธงเธกเธ เธฒเธฉเธต)</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ContentTabs;
