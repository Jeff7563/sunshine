import { TbFileDescription } from 'react-icons/tb';

interface CostVehicleFormProps {
  vehicleList: any[];
  vatRate: number;
  handleVehicleCostChange: (id: number, costPrice: number) => void;
  goodsValue: number;
  vatAmount: number;
  netTotal: number;
}

const CostVehicleForm = ({
  vehicleList,
  vatRate,
  handleVehicleCostChange,
  goodsValue,
  vatAmount,
  netTotal,
}: CostVehicleFormProps) => {
  if (vehicleList.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <TbFileDescription className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p className="font-medium">ยังไม่มีรายการรถ</p>
        <p className="text-sm mt-1">กรุณาค้นหาเลขที่ใบรับในแท็บ "ข้อมูลต้นทุน" เพื่อดึงรายการรถเข้ามา</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-5">
      <div className="overflow-x-auto border border-gray-100 rounded-xl">
        <table className="min-w-[1200px] w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-3 py-3 font-bold w-12 text-center">ลำดับ</th>
              <th className="px-3 py-3 font-bold">ประเภทสินค้า</th>
              <th className="px-3 py-3 font-bold">ยี่ห้อ</th>
              <th className="px-3 py-3 font-bold">รุ่น</th>
              <th className="px-3 py-3 font-bold">แบบ</th>
              <th className="px-3 py-3 font-bold">สี</th>
              <th className="px-3 py-3 font-bold text-center">ขนาด (cc)</th>
              <th className="px-1 py-1 font-bold">เลขตัวถัง</th>
              <th className="px-3 py-3 font-bold">เลขเครื่อง</th>
              <th className="px-3 py-3 font-bold text-center">จำนวน</th>
              <th className="px-3 py-3 font-bold text-right">ราคาก่อนภาษี</th>
              <th className="px-3 py-3 font-bold text-right">ภาษี {vatRate}%</th>
              <th className="px-3 py-3 font-bold text-right">ราคาทุนรวมภาษี</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {vehicleList.map((v, idx) => {
              const vatPerUnit = Math.round(((v.cost_price * vatRate) / 100) * 100) / 100;
              const costWithVat = v.cost_price + vatPerUnit;
              return (
                <tr key={idx} className="hover:bg-accent-50/30 transition-all">
                  <td className="px-3 py-3 text-gray-400 text-xs text-center">{idx + 1}</td>
                  <td className="px-3 py-3 text-gray-600">{v.product_type || '-'}</td>
                  <td className="px-3 py-3 text-gray-600">{v.brand}</td>
                  <td className="px-3 py-3 text-gray-600 font-medium">{v.model}</td>
                  <td className="px-3 py-3 text-gray-600">{v.variant || '-'}</td>
                  <td className="px-3 py-3 text-gray-600">{v.color}</td>
                  <td className="px-3 py-3 text-center text-gray-600">{v.cc}</td>
                  <td className="px-1 py-1 font-mono text-[10px] text-gray-900 font-medium">
                    {v.chassis_no}
                  </td>
                  <td className="px-3 py-3 font-mono text-[10px] text-gray-600">
                    {v.engine_no}
                  </td>
                  <td className="px-3 py-3 text-center text-gray-600">{v.quantity}</td>
                  <td className="px-3 py-3 text-right">
                    <input
                      type="number"
                      value={v.cost_price || ''}
                      onChange={(e) => handleVehicleCostChange(v.id, Number(e.target.value))}
                      className="w-24 px-2 py-1.5 text-right rounded-lg border border-gray-200 focus:border-accent-400 focus:ring-2 focus:ring-accent-500/10 outline-none text-sm"
                      placeholder="0.00"
                    />
                  </td>
                  <td className="px-3 py-3 text-right text-gray-500 text-xs">
                    {vatPerUnit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-3 py-3 text-right font-medium text-gray-900">
                    {costWithVat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 w-full sm:w-96 space-y-3 shadow-sm">
          <div className="text-[10px] text-red-500 font-medium text-right mb-2 italic bg-red-50 py-1 px-2 rounded-lg inline-block float-right">
            * แก้ภาษีได้ไม่เกิน +0.03 และ -0.03 ของราคาเดิม
          </div>
          <div className="clear-both pt-2">
            <div className="flex justify-between text-sm py-1">
              <span className="text-gray-500">มูลค่าสินค้า</span>
              <span className="font-medium text-gray-700">
                {goodsValue.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-sm py-1">
              <span className="text-gray-500">จำนวนภาษี ({vatRate}%)</span>
              <span className="font-medium text-gray-700">
                {vatAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold border-t border-gray-200 pt-3 mt-2">
              <span className="text-gray-700 font-extrabold uppercase tracking-tight">ราคารวมภาษี</span>
              <span className="text-accent-600 text-lg">
                {netTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostVehicleForm;
