import React from 'react';
import { FormField as Field } from '@/components';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbUser, TbGift, TbCar, TbFile, TbFile3D, TbBuildingBank } from 'react-icons/tb';

export const GuaranteesTab = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  updatePaymentItem, paymentItems,
  guarantors, selectedG, updateGuarantor, addGuarantor, removeGuarantor, setSelectedG,
  collaterals, selectedC, updateCollateral, addCollateral, removeCollateral, setSelectedC,
  modals, setModal, emptyAccessory
}: any) => {
  return (
    <>
      {/* ── Tab 5: การค้ำประกัน ── */}
                
                  <>
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                      <SectionLabel>ผู้ค้าประกัน</SectionLabel>
                      <div className="flex gap-4">
                        <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                          <table className="w-full">
                            <thead>
                              <tr>
                                <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                                <th className={thCls} style={{ width: 140 }}><span className="text-red-400">*</span> รหัสผู้ค้า</th>
                                <th className={thCls}>ชื่อผู้ค้า</th>
                                <th className={thCls} style={{ width: 150 }}><span className="text-red-400">*</span> ความสัมพันธ์</th>
                              </tr>
                            </thead>
                            <tbody>
                              {guarantors.length === 0 && (
                                <tr>
                                  <td colSpan={4} className="py-8 text-center text-sm text-gray-300">
                                    ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่ม</span> เพื่อเพิ่มผู้ค้าประกัน
                                  </td>
                                </tr>
                              )}
                              {guarantors.map((g, idx) => (
                                <TableRow key={g.id} row={g} idx={idx} selected={selectedG === g.id}
                                  onSelect={() => setSelectedG(g.id)}
                                  columns={[
                                    { key: 'code', placeholder: 'รหัส' },
                                    { key: 'name', placeholder: 'ชื่อ-นามสกุล' },
                                    { key: 'relation', placeholder: 'ความสัมพันธ์' },
                                  ]}
                                  onChange={updateGuarantor} />
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="flex flex-col gap-2 pt-1">
                          <button onClick={addGuarantor} className={tableActionBtn}><FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม</button>
                          <button onClick={removeGuarantor} disabled={selectedG === null} className={tableActionBtn}>− ลบ</button>
                          <button className={tableActionBtn}>ที่อยู่ผู้ค้า</button>
                          <button className={tableActionBtn}>บันทึก</button>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                      <SectionLabel>หลักทรัพย์</SectionLabel>
                      <div className="flex gap-4">
                        <div className="flex-1 overflow-hidden rounded-xl border border-gray-100">
                          <table className="w-full">
                            <thead>
                              <tr>
                                <th className={thCls} style={{ width: 44 }}>ลำดับ</th>
                                <th className={thCls} style={{ width: 140 }}><span className="text-red-400">*</span> รหัสหลักทรัพย์</th>
                                <th className={thCls}>รายละเอียด</th>
                                <th className={thCls} style={{ width: 150 }}><span className="text-red-400">*</span> หมายเหตุ</th>
                              </tr>
                            </thead>
                            <tbody>
                              {collaterals.length === 0 && (
                                <tr>
                                  <td colSpan={4} className="py-8 text-center text-sm text-gray-300">
                                    ยังไม่มีข้อมูล — กด <span className="font-bold text-accent-400">เพิ่ม</span> เพื่อเพิ่มหลักทรัพย์
                                  </td>
                                </tr>
                              )}
                              {collaterals.map((c, idx) => (
                                <TableRow key={c.id} row={c} idx={idx} selected={selectedC === c.id}
                                  onSelect={() => setSelectedC(c.id)}
                                  columns={[
                                    { key: 'code', placeholder: 'รหัส' },
                                    { key: 'detail', placeholder: 'รายละเอียด' },
                                    { key: 'note', placeholder: 'หมายเหตุ' },
                                  ]}
                                  onChange={updateCollateral} />
                              ))}
                            </tbody>
                          </table>
                        </div>
                        <div className="flex flex-col gap-2 pt-1">
                          <button onClick={addCollateral} className={tableActionBtn}><FaPlus className="inline mr-1 h-3 w-3" /> เพิ่ม</button>
                          <button onClick={removeCollateral} disabled={selectedC === null} className={tableActionBtn}>− ลบ</button>
                          <button className={tableActionBtn}>รายละเอียด</button>
                          <button className={tableActionBtn}>บันทึก</button>
                        </div>
                      </div>
                    </div>
                  </>
    </>
  );
};
