import React from 'react';
import ModalFrame from '@/components/ui/Modal/ModalFrame';
import Button from '@/components/forms/Button';
import InputField from '@/components/forms/InputField';

interface ExternalWorkModalProps {
  open: boolean;
  onClose: () => void;
  newAcc: {
    code: string;
    name: string;
    is_gift: 'Y' | 'N';
    quantity: number;
    unit_price: number;
    discount: number;
  };
  setNewAcc: React.Dispatch<React.SetStateAction<ExternalWorkModalProps['newAcc']>>;
  addAccessory: (source: 'internal' | 'external') => void;
}

const ExternalWorkModal = ({ open, onClose, newAcc, setNewAcc, addAccessory }: ExternalWorkModalProps) => {
  if (!open) return null;

  const handleSubmit = () => {
    const didAdd = addAccessory('external');
    if (didAdd) onClose();
  };

  return (
    <ModalFrame title="งานนอก + ของแถมอื่นๆ" subtitle="เพิ่มรายการงานนอก หรือของแถมอื่นๆ ให้กับใบจอง" onClose={onClose} maxWidth="md">
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            label="รหัสงานนอก / ของแถม"
            value={newAcc.code}
            onChange={(e) => setNewAcc((prev) => ({ ...prev, code: e.target.value }))}
            placeholder="ตัวอย่าง: EXT-001"
          />
          <InputField
            label="ชื่อรายการ"
            value={newAcc.name}
            onChange={(e) => setNewAcc((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="ระบุชื่องานนอก หรือของแถม"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InputField
            label="จำนวน"
            type="number"
            value={newAcc.quantity}
            min={1}
            onChange={(e) => setNewAcc((prev) => ({ ...prev, quantity: Number(e.target.value) || 1 }))}
          />
          <InputField
            label="ราคา/หน่วย"
            type="number"
            value={newAcc.unit_price}
            min={0}
            onChange={(e) => setNewAcc((prev) => ({ ...prev, unit_price: Number(e.target.value) || 0 }))}
            disabled={newAcc.is_gift === 'Y'}
          />
          <InputField
            label="ส่วนลด"
            type="number"
            value={newAcc.discount}
            min={0}
            onChange={(e) => setNewAcc((prev) => ({ ...prev, discount: Number(e.target.value) || 0 }))}
            disabled={newAcc.is_gift === 'Y'}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">สถานะของแถม</label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="external-work-gift"
                  value="Y"
                  checked={newAcc.is_gift === 'Y'}
                  onChange={() => setNewAcc((prev) => ({ ...prev, is_gift: 'Y' }))}
                  className="text-primary-500 focus:ring-primary-500"
                />
                ของแถม
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="external-work-gift"
                  value="N"
                  checked={newAcc.is_gift === 'N'}
                  onChange={() => setNewAcc((prev) => ({ ...prev, is_gift: 'N' }))}
                  className="text-primary-500 focus:ring-primary-500"
                />
                งานนอก
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">ยอดรวมโดยประมาณ</label>
            <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-right text-sm font-semibold text-gray-800">
              {newAcc.is_gift === 'Y' ? '0.00' : ((newAcc.quantity * newAcc.unit_price) - newAcc.discount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>ยกเลิก</Button>
          <Button variant="primary" onClick={handleSubmit}>เพิ่มรายการ</Button>
        </div>
      </div>
    </ModalFrame>
  );
};

export default ExternalWorkModal;
