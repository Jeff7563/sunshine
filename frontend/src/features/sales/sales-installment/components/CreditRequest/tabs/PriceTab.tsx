import React from 'react';
import { FormSection } from '@/components/forms/FormLayout';
import { FormField as Field, SelectField, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { Button, SectionTitle } from '@/components';
import { inputCls, readOnlyCls, Divider, UnitInput } from '../../../../components/SalesUI';

export const PriceTab = ({
  formData, setField, setModalOpen, roundOptions
}: any) => {
  return (
    <>
<>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 xl:gap-6">

                {/* LEFT — ข้อมูลสินค้า (col-span-3) */}
                <div className="lg:col-span-3 xl:col-span-3">
                  <div className="h-full">
                    <SectionTitle as="h3" className="mb-4 text-sm font-bold text-gray-900">ข้อมูลสินค้า</SectionTitle>
                    <div className="space-y-4">
                      <Field label="ประเภทสินค้า">
                        <LookupField label="" value={formData.productType} placeholder="เลือกประเภท" onClick={() => setModalOpen('productType', true)} />
                      </Field>
                      <Field label="ยี่ห้อ">
                        <LookupField label="" value={formData.brand} placeholder="เลือกยี่ห้อ" onClick={() => setModalOpen('brand', true)} />
                      </Field>
                      <Field label="รุ่น">
                        <LookupField label="" value={formData.model} placeholder="เลือกรุ่น" onClick={() => setModalOpen('model', true)} />
                      </Field>
                      <Field label="แบบ">
                        <LookupField label="" value={formData.variant} placeholder="เลือกแบบ" onClick={() => setModalOpen('variant', true)} />
                      </Field>
                      <Field label="สี">
                        <LookupField label="" value={formData.color} placeholder="เลือกสี" onClick={() => setModalOpen('color', true)} />
                      </Field>
                      <Field label="ขนาด">
                        <LookupField label="" value={formData.size} placeholder="เลือกขนาด" onClick={() => setModalOpen('size', true)} />
                      </Field>
                      <Divider />
                      <Field label="ผู้ใช้รถ">
                        <LookupField label="" value={formData.vehicleUser} onClick={() => setModalOpen('vehicleUser', true)} />
                      </Field>
                      <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                        <Field label="สถานะภาพรถ">
                          <div className="mt-2 flex gap-6">
                            {(['new', 'old'] as const).map((v) => (
                              <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600">
                                <input
                                  type="radio"
                                  name="carStatus"
                                  checked={formData.carStatus === v}
                                  onChange={() => setField('carStatus', v)}
                                  className="h-4 w-4 accent-primary-500"
                                />
                                {v === 'new' ? 'รถใหม่' : 'รถเก่า'}
                              </label>
                            ))}
                          </div>
                        </Field>
                      </div>
                    </div>
                  </div>
                </div>

                {/* MIDDLE — ราคาและงวด (col-span-6) */}
                <div className="lg:col-span-6 xl:col-span-6">
                  <div className="h-full">
                    <SectionTitle as="h3" className="mb-4 text-sm font-bold text-gray-900">ราคาและงวด</SectionTitle>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="ราคาขายสดรวม VAT" required>
                          <UnitInput type="text" placeholder="0" unit="บาท" />
                        </Field>
                        <Field label="เงินดาวน์รวม VAT" required>
                          <UnitInput type="text" placeholder="0" unit="บาท" />
                        </Field>
                        <Field label="ราคาขายสดก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" />
                        </Field>
                        <Field label="เงินดาวน์ก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" />
                        </Field>
                        <Field label="ยอดตั้งลูกหนี้ก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" />
                        </Field>
                        <Field label="ยอดตั้งลูกหนี้รวม VAT">
                          <UnitInput placeholder="0" unit="บาท" />
                        </Field>
                      </div>
                      <Divider />
                      <div className="grid grid-cols-3 gap-4">
                        <Field label="ผ่อนจำนวน" required>
                          <UnitInput type="text" placeholder="0" unit="เดือน" />
                        </Field>
                        <Field label="จำนวนงวด" required>
                          <UnitInput type="text" placeholder="0" unit="งวด" />
                        </Field>
                        <Field label="ดอกเบี้ยร้อยละ" required>
                          <UnitInput type="text" placeholder="0" unit="ต่อปี" />
                        </Field>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="ดอกเบี้ยเช่าซื้อ">
                          <UnitInput placeholder="0" unit="ต่อเดือน" readOnly />
                        </Field>
                        <Field label="ดอกเบี้ยรวม">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ราคาขายผ่อนก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ผ่อนงวดละก่อน VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ราคาขายผ่อนรวม VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                        <Field label="ผ่อนงวดละรวม VAT">
                          <UnitInput placeholder="0" unit="บาท" readOnly />
                        </Field>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <Field label="อัตรา VAT">
                          <UnitInput placeholder="7" unit="%" />
                        </Field>
                        <Field label="เบี้ยปรับล่าช้า" required>
                          <UnitInput type="text" placeholder="0" unit="ต่อเดือน" />
                        </Field>
                        <Field label="ล่าช้าได้ไม่เกิน" required>
                          <UnitInput type="text" placeholder="0" unit="วัน" />
                        </Field>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT — ตั้งค่าและสรุปยอด (col-span-3) */}
                <div className="lg:col-span-3 xl:col-span-3">
                  <div className="h-full">
                    <SectionTitle as="h3" className="mb-4 text-sm font-bold text-gray-900">ตั้งค่าและสรุปยอด</SectionTitle>
                    <div className="space-y-6">
                      <div className="rounded-xl border border-dashed border-primary-200 bg-primary-50/30 p-4 space-y-4">
                        <Field label="อัตราดอกเบี้ย">
                          <div className="mt-1 flex gap-4">
                            {(['month', 'year'] as const).map((v) => (
                              <label key={v} className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600">
                                <input
                                  type="radio"
                                  name="ratePeriod"
                                  checked={formData.interestRatePeriod === v}
                                  onChange={() => setField('interestRatePeriod', v)}
                                  className="h-4 w-4 accent-primary-500"
                                />
                                {v === 'month' ? 'ต่อเดือน' : 'ต่อปี'}
                              </label>
                            ))}
                          </div>
                        </Field>
                        <Field label="คำนวณราคา">
                          <div className="mt-1 flex flex-col gap-2">
                            {roundOptions.map((opt) => (
                              <label
                                key={opt.value}
                                className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-600"
                              >
                                <input
                                  type="radio"
                                  name="roundType"
                                  checked={formData.roundType === opt.value}
                                  onChange={() => setField('roundType', opt.value)}
                                  className="h-4 w-4 accent-primary-500"
                                />
                                {opt.label}
                              </label>
                            ))}
                          </div>
                        </Field>
                      </div>

                      <div>
                        <p className="mb-3 text-sm font-bold text-gray-900 uppercase tracking-widest">สรุปยอด</p>
                        <div className="space-y-2.5">
                          {[
                            { label: 'เงินต้นก่อน VAT', unit: 'บาท' },
                            { label: 'ภาษี', unit: 'บาท' },
                            { label: 'ดอกผลก่อน VAT', unit: 'บาท' },
                            { label: 'รวมทั้งสัญญา', unit: 'บาท' },
                          ].map(({ label, unit }) => (
                            <div key={label} className="flex flex-col gap-1">
                              <span className="text-xs font-semibold text-gray-500">{label}</span>
                              <UnitInput placeholder="0" unit={unit} readOnly className="!py-1.5 !text-sm" />
                            </div>
                          ))}
                        </div>
                        <div className="mt-6">
                          <Button variant="primary" fullWidth>คำนวณราคาขาย</Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              
            </>
    </>
  );
};
