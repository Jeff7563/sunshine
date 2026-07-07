import { useEffect, useState, useCallback } from 'react';
import { TbCar, TbSearch } from 'react-icons/tb';
import { DetailModalShell } from '@/components/modals/DetailModalShell';
import { BodyText } from '@/components/data-display/Typography';
import { STOCK_INPUT_CLASS } from '@/features/stock/components';
import type { TransferVehicle } from '@/regionAPI/st/st_stock_transfer/types';

interface TransferAddVehicleModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (vehicle: TransferVehicle) => void;
  lookupVehicles: TransferVehicle[];
  warehouses?: { id: number; warehouse_name?: string }[];
  existingChassis?: string[];
  recallChassis?: string[];
}

const transferStatusLabel = (v: TransferVehicle) => {
  const isPending = v.transfer_status === 'Pending' || v.transfer_status === 'รอโอนย้าย';
  if ((v as { contract_no?: string }).contract_no) return 'ขายแล้ว';
  if (isPending) return 'รอโอนย้าย';
  return v.transfer_status === 'พร้อมขาย' ? 'พร้อมขาย' : v.transfer_status || 'เตรียมโอนย้าย';
};

const ReadOnlyField = ({ label, value }: { label: string; value: string }) => (
  <div>
    <BodyText as="label" className="text-[13px] font-medium text-slate-700 block mb-1.5">
      {label}
    </BodyText>
    <input
      type="text"
      readOnly
      value={value || '-'}
      className={`${STOCK_INPUT_CLASS} bg-slate-50 text-slate-700 cursor-default`}
    />
  </div>
);

const TransferAddVehicleModal = ({
  open,
  onClose,
  onSubmit,
  lookupVehicles,
  warehouses = [],
  existingChassis = [],
  recallChassis = [],
}: TransferAddVehicleModalProps) => {
  const [chassisInput, setChassisInput] = useState('');
  const [found, setFound] = useState<TransferVehicle | null>(null);
  const [notFoundMsg, setNotFoundMsg] = useState('');
  const [duplicateMsg, setDuplicateMsg] = useState('');

  useEffect(() => {
    if (open) {
      setChassisInput('');
      setFound(null);
      setNotFoundMsg('');
      setDuplicateMsg('');
    }
  }, [open]);

  const resolveWarehouseName = (v: TransferVehicle) => {
    const wId = (v as { warehouse_id?: number }).warehouse_id || v.from_warehouse_id;
    return warehouses.find((w) => w.id === wId)?.warehouse_name || (wId ? `ID: ${wId}` : '-');
  };

  const runLookup = useCallback(() => {
    const term = chassisInput.trim().toUpperCase();
    setNotFoundMsg('');
    setDuplicateMsg('');
    setFound(null);

    if (!term) return;

    if (recallChassis.some((c) => c.toUpperCase() === term)) {
      setDuplicateMsg('เลขตัวถังนี้มีในใบเรียกเก็บแล้ว — ไม่สามารถเพิ่มซ้ำได้');
      return;
    }

    if (existingChassis.some((c) => c.toUpperCase() === term)) {
      setDuplicateMsg('มีเลขตัวถังนี้ในรายการแล้ว');
      return;
    }

    const match = lookupVehicles.find((v) => v.chassis_no?.toUpperCase() === term);
    if (!match) {
      setNotFoundMsg('ไม่พบรถในสต็อกสาขานี้');
      return;
    }

    setFound(match);
  }, [chassisInput, lookupVehicles, existingChassis, recallChassis]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!found) {
      runLookup();
      return;
    }
    onSubmit(found);
    onClose();
  };

  const display = found
    ? {
        warehouse: resolveWarehouseName(found),
        brand: found.brand || '-',
        model: found.model_desc || found.model_name || '-',
        color: found.color || '-',
        type_code: found.type_code || '-',
        cc: found.engine_size ? `${found.engine_size} CC` : '-',
        chassis: found.chassis_no || '-',
        condition: found.condition || '-',
        status: transferStatusLabel(found),
      }
    : null;

  return (
    <DetailModalShell
      isOpen={open}
      onClose={onClose}
      title="เพิ่มรถ"
      subtitle="ค้นหาด้วยเลขตัวถัง — ระบบจะดึงรายละเอียดจากสต็อกอัตโนมัติ"
      icon={<TbCar className="w-5 h-5" />}
      widthClass="max-w-[min(720px,94vw)]"
      footer={
        <>
          <span className="text-sm text-zinc-500 hidden sm:inline">
            {found ? 'ตรวจสอบข้อมูลแล้วกดเพิ่มรถ' : 'ค้นหาเลขตัวถังก่อนเพิ่มรายการ'}
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              form="transfer-add-vehicle-form"
              disabled={!found}
              className="px-4 py-2 text-sm font-semibold text-primary-text bg-primary-500 hover:bg-primary-600 rounded-lg transition-colors disabled:opacity-40"
            >
              เพิ่มรถ
            </button>
          </div>
        </>
      }
    >
      <form id="transfer-add-vehicle-form" onSubmit={handleSubmit}>
        <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
          <div className="p-5 space-y-4 border-b border-zinc-100">
            <BodyText as="label" className="text-[13px] font-medium text-slate-700 block mb-1.5">
              เลขตัวถัง <span className="text-rose-500">*</span>
            </BodyText>
            <div className="flex gap-2">
              <input
                type="text"
                value={chassisInput}
                onChange={(e) => {
                  setChassisInput(e.target.value.toUpperCase());
                  setFound(null);
                  setNotFoundMsg('');
                  setDuplicateMsg('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    runLookup();
                  }
                }}
                placeholder="ระบุเลขตัวถัง"
                className={`${STOCK_INPUT_CLASS} font-mono flex-1`}
                autoFocus
              />
              <button
                type="button"
                onClick={runLookup}
                disabled={!chassisInput.trim()}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <TbSearch className="w-4 h-4" />
                ค้นหา
              </button>
            </div>
            {notFoundMsg && (
              <BodyText as="p" className="text-sm text-rose-600">{notFoundMsg}</BodyText>
            )}
            {duplicateMsg && (
              <BodyText as="p" className="text-sm text-amber-600">{duplicateMsg}</BodyText>
            )}
          </div>

          {display && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4 p-5 bg-slate-50/50">
              <ReadOnlyField label="คลังปัจจุบัน" value={display.warehouse} />
              <ReadOnlyField label="สถานะโอนย้าย" value={display.status} />
              <ReadOnlyField label="ยี่ห้อ" value={display.brand} />
              <ReadOnlyField label="รุ่นสินค้าย่อย" value={display.model} />
              <ReadOnlyField label="สีรถ" value={display.color} />
              <ReadOnlyField label="แบบ" value={display.type_code} />
              <ReadOnlyField label="CC" value={display.cc} />
              <ReadOnlyField label="เลขตัวถัง" value={display.chassis} />
              <ReadOnlyField label="กลุ่มสินค้า" value={display.condition} />
            </div>
          )}
        </div>
      </form>
    </DetailModalShell>
  );
};

export default TransferAddVehicleModal;
