interface CustomerSummaryCardsProps {
  totalCount: number;
  activeCount: number;
  vipCount: number;
}

export const CustomerSummaryCards = ({ totalCount, activeCount, vipCount }: CustomerSummaryCardsProps) => {
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
        <p className="text-sm font-bold text-gray-500 relative z-10">ลูกค้าทั้งหมด</p>
        <p className="text-3xl font-black text-blue-600 mt-2 relative z-10">
          {totalCount} <span className="text-base font-bold text-blue-400">ราย</span>
        </p>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 flex flex-col justify-center items-center text-center">
        <p className="text-sm font-bold text-gray-500">ลูกค้าใช้งานอยู่</p>
        <p className="text-3xl font-black text-green-600 mt-2">
          {activeCount} <span className="text-base font-bold text-green-400">ราย</span>
        </p>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-accent-100 p-5 flex flex-col justify-center items-center text-center">
        <p className="text-sm font-bold text-gray-500">ลูกค้า VIP</p>
        <p className="text-3xl font-black text-accent-600 mt-2">
          {vipCount} <span className="text-base font-bold text-accent-400">ราย</span>
        </p>
      </div>
    </section>
  );
};
