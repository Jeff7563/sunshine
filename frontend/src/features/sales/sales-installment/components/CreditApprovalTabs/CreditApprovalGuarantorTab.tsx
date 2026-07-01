import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbChevronRight } from 'react-icons/tb';
import {
  INST_FIELDSET,
  INST_FIELDSET_LEGEND,
  INST_INPUT_RO,
  INST_SIDE_BTN,
} from '../SalesInstallmentContract/installmentFormStyles';
import type { SalesInstallmentCollateral, SalesInstallmentGuarantor } from '@/regionAPI/sl/pageHooks/sales-installment/type';

const thCls =
  'bg-slate-50 px-2 py-2 text-left text-xs font-semibold text-slate-600 border-b border-slate-200 whitespace-nowrap';
const tdCls = 'px-2 py-1.5 align-middle';
const selCls = 'w-6 px-1 py-1.5 text-center';

const Req = () => <span className="text-red-500">*</span>;

interface CreditApprovalGuarantorTabProps {
  guarantors: SalesInstallmentGuarantor[];
  collaterals: SalesInstallmentCollateral[];
  hasSelection: boolean;
  selectionKey?: number | null;
}

function RoCell({ value, label }: { value: string; label: string }) {
  return (
    <input
      type="text"
      readOnly
      aria-label={label}
      value={value}
      className={`${INST_INPUT_RO} h-[34px] text-sm`}
    />
  );
}

export const CreditApprovalGuarantorTab = ({
  guarantors,
  collaterals,
  hasSelection,
  selectionKey,
}: CreditApprovalGuarantorTabProps) => {
  const navigate = useNavigate();
  const [selectedG, setSelectedG] = useState<number | null>(null);
  const [selectedC, setSelectedC] = useState<number | null>(null);

  useEffect(() => {
    setSelectedG(guarantors[0]?.id ?? null);
    setSelectedC(collaterals[0]?.id ?? null);
  }, [selectionKey, guarantors, collaterals]);

  if (!hasSelection) {
    return (
      <p className="py-8 text-center text-sm text-slate-400">
        เลือกรายการใบคำขอสินเชื่อจากแท็บรายการก่อน
      </p>
    );
  }

  const selectedGuarantor = guarantors.find((g) => g.id === selectedG);

  const handleGuarantorAddress = () => {
    if (!selectedGuarantor?.code) return;
    // TODO: open guarantor address modal when API is ready
  };

  const handleCollateralDetail = () => {
    if (selectedC == null) return;
    // TODO: open collateral detail modal when API is ready
  };

  const handleContractInquiry = () => {
    if (!selectedGuarantor?.code) return;
    navigate('/sales/sales-inquiry/guarantor-history', {
      state: { guarantorCode: selectedGuarantor.code },
    });
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_168px]">
      <div className="space-y-4">
        <fieldset className={INST_FIELDSET}>
          <legend className={INST_FIELDSET_LEGEND}>ผู้ค้ำประกัน</legend>
          <div className="flex gap-3">
            <div className="min-w-0 flex-1 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={thCls} style={{ width: 28 }} />
                    <th className={thCls} style={{ width: 52 }}>
                      ลำดับ
                    </th>
                    <th className={thCls} style={{ width: 130 }}>
                      <Req /> รหัสผู้ค้ำ
                    </th>
                    <th className={thCls}>ชื่อผู้ค้ำ</th>
                    <th className={thCls} style={{ width: 140 }}>
                      <Req /> ความสัมพันธ์
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {guarantors.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-slate-300">
                        ไม่มีข้อมูลผู้ค้ำประกัน
                      </td>
                    </tr>
                  ) : (
                    guarantors.map((g, idx) => {
                      const isSelected = selectedG === g.id;
                      return (
                        <tr
                          key={g.id}
                          onClick={() => setSelectedG(g.id)}
                          className={`cursor-pointer border-b border-slate-50 transition-colors last:border-0 ${
                            isSelected ? 'bg-primary-50/50' : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <td className={selCls}>
                            {isSelected ? (
                              <TbChevronRight className="mx-auto h-4 w-4 text-slate-800" />
                            ) : null}
                          </td>
                          <td className={`${tdCls} text-center text-xs text-slate-500`}>{idx + 1}</td>
                          <td className={tdCls}>
                            <RoCell value={g.code} label="รหัสผู้ค้ำ" />
                          </td>
                          <td className={tdCls}>
                            <RoCell value={g.name} label="ชื่อผู้ค้ำ" />
                          </td>
                          <td className={tdCls}>
                            <RoCell value={g.relation} label="ความสัมพันธ์" />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex shrink-0 flex-col gap-2 pt-1">
              <button
                type="button"
                className={INST_SIDE_BTN}
                disabled={!selectedGuarantor?.code}
                onClick={handleGuarantorAddress}
              >
                ที่อยู่ผู้ค้ำ
              </button>
            </div>
          </div>
        </fieldset>

        <fieldset className={INST_FIELDSET}>
          <legend className={INST_FIELDSET_LEGEND}>หลักทรัพย์</legend>
          <div className="flex gap-3">
            <div className="min-w-0 flex-1 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className={thCls} style={{ width: 28 }} />
                    <th className={thCls} style={{ width: 52 }}>
                      ลำดับ
                    </th>
                    <th className={thCls} style={{ width: 130 }}>
                      <Req /> รหัสหลักทรัพย์
                    </th>
                    <th className={thCls}>รายละเอียด</th>
                    <th className={thCls} style={{ width: 140 }}>
                      <Req /> ความสัมพันธ์
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {collaterals.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-slate-300">
                        ไม่มีข้อมูลหลักทรัพย์
                      </td>
                    </tr>
                  ) : (
                    collaterals.map((c, idx) => {
                      const isSelected = selectedC === c.id;
                      return (
                        <tr
                          key={c.id}
                          onClick={() => setSelectedC(c.id)}
                          className={`cursor-pointer border-b border-slate-50 transition-colors last:border-0 ${
                            isSelected ? 'bg-primary-50/50' : 'hover:bg-slate-50/80'
                          }`}
                        >
                          <td className={selCls}>
                            {isSelected ? (
                              <TbChevronRight className="mx-auto h-4 w-4 text-slate-800" />
                            ) : null}
                          </td>
                          <td className={`${tdCls} text-center text-xs text-slate-500`}>{idx + 1}</td>
                          <td className={tdCls}>
                            <RoCell value={c.code} label="รหัสหลักทรัพย์" />
                          </td>
                          <td className={tdCls}>
                            <RoCell value={c.detail} label="รายละเอียด" />
                          </td>
                          <td className={tdCls}>
                            <RoCell value={c.note} label="ความสัมพันธ์" />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex shrink-0 flex-col gap-2 pt-1">
              <button
                type="button"
                className={INST_SIDE_BTN}
                disabled={selectedC == null}
                onClick={handleCollateralDetail}
              >
                รายละเอียด
              </button>
            </div>
          </div>
        </fieldset>
      </div>

      <div className="flex xl:block">
        <button
          type="button"
          className="inline-flex min-h-[120px] w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-4 text-center text-sm font-medium leading-snug text-slate-700 transition-colors hover:border-primary-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 xl:min-h-[140px]"
          disabled={!selectedGuarantor?.code}
          onClick={handleContractInquiry}
        >
          สอบถามยอดค้างชำระ
          <br />
          และ รายละเอียดสัญญา
        </button>
      </div>
    </div>
  );
};
