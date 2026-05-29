import React from 'react';
import { FormSection } from '@/components/forms/FormLayout';
import { FormField as Field, SelectField, InputField } from '@/components/forms';
import { Button } from '@/components';
import { FaPlus } from 'react-icons/fa6';

export const GuarantorTab = ({
  guarantors, selectedG, setSelectedG, addGuarantor, removeGuarantor, updateGuarantor,
  collaterals, selectedC, setSelectedC, addCollateral, removeCollateral, updateCollateral,
  TableRow, thCls
}: any) => {
  return (
    <>
<>
              {/* Guarantor Table */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-bold text-gray-800">รายชื่อผู้ค้ำประกัน</h3>
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-lg shadow-sm">{guarantors.length} รายการ</span>
                  </div>
                  <Button variant="primary" size="sm">
                    สอบถามยอดค้างชำระและรายละเอียดสัญญา
                  </Button>
                </div>
                <div>
                  <div className="flex gap-4">
                    <div className="flex-1 overflow-hidden rounded-lg border border-gray-200 border-t-[3px] border-t-orange-500 bg-white shadow-sm">
                      <table className="w-full table-fixed border-collapse">
                        <thead>
                          <tr>
                            <th className={thCls} style={{ width: '8%' }}>ลำดับ</th>
                            <th className={thCls} style={{ width: '25%' }}>
                              <span className="mr-0.5 text-red-500">*</span>รหัสผู้ค้ำ
                            </th>
                            <th className={thCls} style={{ width: '42%' }}>ชื่อผู้ค้ำ</th>
                            <th className={thCls} style={{ width: '25%' }}>
                              <span className="mr-0.5 text-red-500">*</span>ความสัมพันธ์
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {guarantors.length === 0 && (
                            <tr>
                              <td colSpan={4} className="py-12 text-center text-sm italic text-gray-300">
                                ไม่มีข้อมูลผู้ค้าประกัน — คลิกปุ่ม{' '}
                                <span className="not-italic font-bold text-orange-400">เพิ่ม</span>{' '}
                                เพื่อเพิ่มรายการ
                              </td>
                            </tr>
                          )}
                          {guarantors.map((g, idx) => (
                            <TableRow
                              key={g.id} row={g} idx={idx}
                              selected={selectedG === g.id}
                              onSelect={() => setSelectedG(g.id)}
                              columns={[
                                { key: 'code', placeholder: 'รหัส...' },
                                { key: 'name', placeholder: 'ชื่อผู้ค้ำ...' },
                                { key: 'relation', placeholder: 'ความสัมพันธ์...' },
                              ]}
                              onChange={updateGuarantor}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 w-28">
                      <Button variant="outline" fullWidth size="sm" onClick={addGuarantor} icon={FaPlus}>
                        เพิ่ม
                      </Button>
                      <Button variant="outline" fullWidth size="sm" onClick={removeGuarantor} disabled={selectedG === null}>
                        − ลบ
                      </Button>
                      <Button variant="outline" fullWidth size="sm">ที่อยู่ผู้ค้า</Button>
                      <Button variant="outline" fullWidth size="sm">บันทึก</Button>
                    </div>
                  </div>
                </div>
              </div>
              {/* Collateral Table */}
              {/* Collateral Table */}
              <div className="space-y-4 mt-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="text-base font-bold text-gray-800">หลักทรัพย์</h3>
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-lg shadow-sm">{collaterals.length} รายการ</span>
                  </div>
                </div>
                <div>
                  <div className="flex gap-4">
                    <div className="flex-1 overflow-hidden rounded-lg border border-gray-200 border-t-[3px] border-t-orange-500 bg-white shadow-sm">
                      <table className="w-full table-fixed border-collapse">
                        <thead>
                          <tr>
                            <th className={thCls} style={{ width: '8%' }}>ลำดับ</th>
                            <th className={thCls} style={{ width: '25%' }}>
                              <span className="mr-0.5 text-red-500">*</span>รหัสหลักทรัพย์
                            </th>
                            <th className={thCls} style={{ width: '42%' }}>รายละเอียด</th>
                            <th className={thCls} style={{ width: '25%' }}>
                              <span className="mr-0.5 text-red-500">*</span>หมายเหตุ
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {collaterals.length === 0 && (
                            <tr>
                              <td colSpan={4} className="py-12 text-center text-sm italic text-gray-300">
                                ไม่มีข้อมูลหลักทรัพย์ — คลิกปุ่ม{' '}
                                <span className="not-italic font-bold text-orange-400">เพิ่ม</span>{' '}
                                เพื่อเพิ่มรายการ
                              </td>
                            </tr>
                          )}
                          {collaterals.map((c, idx) => (
                            <TableRow
                              key={c.id} row={c} idx={idx}
                              selected={selectedC === c.id}
                              onSelect={() => setSelectedC(c.id)}
                              columns={[
                                { key: 'code', placeholder: 'รหัส...' },
                                { key: 'detail', placeholder: 'รายละเอียด...' },
                                { key: 'note', placeholder: 'หมายเหตุ...' },
                              ]}
                              onChange={updateCollateral}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 w-28">
                      <Button variant="outline" fullWidth size="sm" onClick={addCollateral} icon={FaPlus}>
                        เพิ่ม
                      </Button>
                      <Button variant="outline" fullWidth size="sm" onClick={removeCollateral} disabled={selectedC === null}>
                        − ลบ
                      </Button>
                      <Button variant="outline" fullWidth size="sm">รายละเอียด</Button>
                      <Button variant="outline" fullWidth size="sm">บันทึก</Button>
                    </div>
                  </div>
                </div>
              </div>

              
            </>
    </>
  );
};
