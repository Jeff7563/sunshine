import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FormField as Field, FormSection, InputField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { CollapsibleSection, inputCls, readOnlyCls } from '../../../../components/SalesUI';
import { LookupField } from '../../../../../stock/components';
import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbUser, TbCar, TbFileText, TbGift } from 'react-icons/tb';
import { 
  PRODUCT_TYPE_OPTIONS, VEHICLE_BRAND_OPTIONS, VEHICLE_MODEL_OPTIONS, 
  VEHICLE_STYLE_OPTIONS, VEHICLE_SIZE_OPTIONS, VEHICLE_STATUS_OPTIONS 
} from '../../../mocks/booking.mock';

export const DataCarTab = ({
  formData, set, activeBranches, newAcc, setNewAcc, addAccessory, removeAccessory, accessoryTotal, grandTotal,
  modals, setModal, emptyAccessory
}: any) => {
  const navigate = useNavigate();
  return (
    <>
      <div>
                    <FormSection title="การระบุตัวรถ" showDivider={false}>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide px-0.5">เลือกเลขตัวถัง</label>
                        <LookupField value={formData.variant} placeholder="เลขถังรถ" onClick={() => setModal('variant', true)} />
                        <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">กรณีจองใหม่และระบุเลขถัง ระบบจะ Popup มาแสดงให้เอง</p>
                      </div>
                      <Field label="ระบุจาก PO">
                        <LookupField value={formData.po_no} placeholder="เลขที่ใบสั่งซื้อ" onClick={() => setModal('po', true)} />
                      </Field>
                      <div></div>
                      <Field label="เลขถัง"><InputField hideLabel value={formData.variant} onChange={(e) => set({ variant: e.target.value })} placeholder="เลขถังรถ" /></Field>
                      <Field label="รหัสคลังสินค้า"><InputField hideLabel value={formData.warehouse_code} disabled placeholder="" /></Field>
                    </FormSection>

                    <FormSection title="การระบุตัวรถ">
                      {/*  เลือกยี่ห้อ-รุ่น-แบบ-สี-ขนาด-สถานะ (มีปุ่มพิเศษ) */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-sm font-bold text-gray-700 block cursor-pointer">ประเภทสินค้า</label>
                          <button
                            type="button"
                            onClick={() => {}} //ยังไม่ทำ popup ตัวนี้
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-orange-200 bg-orange-50 text-orange-600 text-[10px] font-semibold hover:bg-orange-100 transition-colors"
                          >
                            <TbCar className="w-3 h-3" />
                            เลือกยี่ห้อ-รุ่น-แบบ-สี-ขนาด-สถานะ
                          </button>
                        </div>
                        <LookupField value={PRODUCT_TYPE_OPTIONS.find((p) => p.code === formData.product_type)?.name ?? ''}
                          placeholder="เลือกประเภท" onClick={() => setModal('productType', true)} />
                      </div>
                      <Field label="ยี่ห้อ">
                        <LookupField value={VEHICLE_BRAND_OPTIONS.find((p) => p.code === formData.vehicle_brand)?.name ?? ''} placeholder="เลือกยี่ห้อ" onClick={() => setModal('vehicleBrand', true)} />
                      </Field>
                      <Field label="รุ่น">
                        <LookupField value={VEHICLE_MODEL_OPTIONS.find((p) => p.code === formData.vehicle_model)?.name ?? ''} placeholder="เลือกรุ่น" onClick={() => setModal('vehicleModel', true)} />
                      </Field>
                      <Field label="แบบ">
                        <LookupField value={VEHICLE_STYLE_OPTIONS.find((p) => p.code === formData.vehicle_style)?.name ?? ''} placeholder="เลือกแบบ" onClick={() => setModal('vehicleStyle', true)} />
                      </Field>
                      <Field label="สี">
                        <LookupField value={formData.color} placeholder="เลือกสี" onClick={() => setModal('color', true)} />
                      </Field>
                      <Field label="ขนาด (cc)">
                        <LookupField value={VEHICLE_SIZE_OPTIONS.find((p) => p.code === formData.size)?.name ?? ''} placeholder="เลือกขนาด" onClick={() => setModal('size', true)} />
                      </Field>
                      <Field label="สถานะ">
                        <LookupField value={VEHICLE_STATUS_OPTIONS.find((s) => s.code === formData.vehicle_status)?.name ?? ''} placeholder="เลือกสถานะ" onClick={() => setModal('vehicleStatus', true)} />
                      </Field>
                    </FormSection>

                    <FormSection title="ราคามาตรฐาน">
                      <Field label="ราคารถมาตรฐาน"><InputField hideLabel type="text" value={formData.vehicle_price} min={0} onChange={(e) => set({ vehicle_price: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} /></Field>
                      <Field label="ราคาอุปกรณ์"><InputField hideLabel type="text" value={formData.accessory_price} onChange={(e) => set({ accessory_price: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} /></Field>
                      <Field label="ส่วนลดเงินสด"><InputField hideLabel type="text" value={formData.cash_discount} onChange={(e) => set({ cash_discount: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} /></Field>
                      <Field label="ราคาขาย+อุปกรณ์รวมภาษี"><InputField hideLabel type="text" value={formData.total_price} onChange={(e) => set({ total_price: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} /></Field>
                      <Field label="เงินจองรวมภาษี"><InputField hideLabel type="text" value={formData.total_price_vat} onChange={(e) => set({ total_price_vat: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} /></Field>
                      <Field label="ยอดคงเหลือ"><InputField hideLabel type="text" value={formData.remaining_balance} onChange={(e) => set({ remaining_balance: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} /></Field>
                    </FormSection>

                    <FormSection title="วันที่นัดรับรถและยอดค้างชำระ">
                      <DatePicker label="วันนัดรับรถ" value={formData.booking_date} onChange={(val) => set({ booking_date: val })} />
                      <DatePicker label="วันรับรถจริง" value={formData.booking_date_succeed} onChange={(val) => set({ booking_date_succeed: val })} />
                      <div></div>
                      <Field label="ชำระเงินจองแล้ว"><InputField hideLabel type="text" value={formData.booking_fee} onChange={(e) => set({ booking_fee: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} /></Field>
                      <Field label="ยอดค้างชำระ"><InputField hideLabel type="text" value={formData.outstanding_balance} onChange={(e) => set({ outstanding_balance: Number(String(e.target.value).replace(/[^0-9.]/g, '')) })} /></Field>
                    </FormSection>

                    <FormSection title="ข้อมูลเพิ่มเติม">
                      <Field label="หมายเหตุ" colSpan={3}>
                        <textarea
                          value={formData.remark}
                          onChange={(e) => set({ remark: e.target.value })}
                          rows={3}
                          placeholder="ระบุหมายเหตุเพิ่มเติม (ถ้ามี)"
                          className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 text-sm font-normal text-gray-800 outline-none transition-all placeholder:text-gray-300 bg-white hover:bg-gray-50/30"
                        />
                      </Field>
                    </FormSection>
      </div>
    </>
  );
};
