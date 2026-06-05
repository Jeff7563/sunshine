import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { TbX, TbEdit, TbCheck, TbSettings } from 'react-icons/tb';
import { DepositTypeMapping, MOCK_DEPOSIT_MAPPINGS } from '../mocks/deposit-receipt.mock';

interface DepositMappingModalProps {
  onClose: () => void;
}

export const DepositMappingModal: React.FC<DepositMappingModalProps> = ({ onClose }) => {
  const [mappings, setMappings] = useState<DepositTypeMapping[]>(MOCK_DEPOSIT_MAPPINGS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<DepositTypeMapping | null>(null);

  const handleEdit = (mapping: DepositTypeMapping) => {
    setEditingId(mapping.deposit_type_code);
    setEditForm({ ...mapping });
  };

  const handleSave = () => {
    if (editForm) {
      setMappings(mappings.map(m => m.deposit_type_code === editForm.deposit_type_code ? editForm : m));
      setEditingId(null);
      setEditForm(null);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 text-blue-600 rounded-xl">
              <TbSettings size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">ตั้งค่ารหัสชำระค่าเงินมัดจำ</h2>
              <p className="text-sm text-gray-500">กำหนดว่าประเภทรับมัดจำแต่ละแบบ ต้องบันทึกเข้าบัญชีรหัสชำระค่าอะไร</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <TbX size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <div className="border border-gray-200 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500 font-semibold">
                  <th className="p-4">รหัสประเภทรับมัดจำ</th>
                  <th className="p-4">ชื่อรับมัดจำ</th>
                  <th className="p-4">รหัสชำระค่า</th>
                  <th className="p-4">ชื่อชำระค่า</th>
                  <th className="p-4 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {mappings.map((mapping) => (
                  <tr key={mapping.deposit_type_code} className="hover:bg-gray-50/50 transition-colors">
                    <td className="p-4 font-mono text-gray-600">{mapping.deposit_type_code}</td>
                    <td className="p-4 font-semibold text-gray-800">{mapping.deposit_name}</td>
                    
                    {editingId === mapping.deposit_type_code && editForm ? (
                      <>
                        <td className="p-4">
                          <input 
                            type="text"
                            value={editForm.payment_code}
                            onChange={e => setEditForm({ ...editForm, payment_code: e.target.value })}
                            className="w-24 px-3 py-1.5 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                          />
                        </td>
                        <td className="p-4">
                          <input 
                            type="text"
                            value={editForm.payment_name}
                            onChange={e => setEditForm({ ...editForm, payment_name: e.target.value })}
                            className="w-full px-3 py-1.5 border border-blue-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={handleSave}
                            className="text-green-600 hover:bg-green-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-semibold transition-colors w-max ml-auto"
                          >
                            <TbCheck size={16} /> บันทึก
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-4 font-mono text-blue-600 font-medium bg-blue-50/30">{mapping.payment_code}</td>
                        <td className="p-4 text-gray-700 bg-blue-50/30">{mapping.payment_name}</td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => handleEdit(mapping)}
                            className="text-gray-400 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                          >
                            <TbEdit size={18} />
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
