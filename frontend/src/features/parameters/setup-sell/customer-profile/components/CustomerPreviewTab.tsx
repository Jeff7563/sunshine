import React from 'react';
import { TbUser, TbMap2, TbCar, TbCheck } from 'react-icons/tb';
import type { CustomerProfileForm, CustomerAddress, CustomerEntityTab } from '../types';

interface CustomerPreviewTabProps {
    entityTab: CustomerEntityTab;
    personForm: CustomerProfileForm;
    companyForm: CustomerProfileForm;
    addresses: Record<string, CustomerAddress | null>;
    saving?: boolean;
    onSave: () => void;
}

const CustomerPreviewTab: React.FC<CustomerPreviewTabProps> = ({
    entityTab,
    personForm,
    companyForm,
    addresses,
    saving,
    onSave
}) => {
    const form = entityTab === 'IND' ? personForm : companyForm;

    const InfoRow = ({ label, value }: { label: string; value: string | number | null | undefined }) => (
        <div className="flex flex-col gap-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</span>
            <span className="text-sm font-semibold text-slate-700">{value || '-'}</span>
        </div>
    );

    const SectionHeader = ({ icon: Icon, title }: { icon: any; title: string }) => (
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary-50 text-primary-600 flex items-center justify-center">
                <Icon size={18} />
            </div>
            <h3 className="text-md font-bold text-slate-800">{title}</h3>
        </div>
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center shadow-md shadow-primary-100">
                            <TbCheck size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">ตรวจสอบข้อมูลลูกค้า</h2>
                            <p className="text-xs text-slate-500 font-medium">กรุณาตรวจสอบความถูกต้องก่อนกดบันทึกข้อมูลลงในระบบ</p>
                        </div>
                    </div>
                </div>

                <div className="p-8 space-y-10">
                    {/* ข้อมูลพื้นฐาน */}
                    <section>
                        <SectionHeader icon={TbUser} title={entityTab === 'IND' ? 'ข้อมูลบุคคลธรรมดา' : 'ข้อมูลนิติบุคคล'} />
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
                            <InfoRow label="รหัสลูกค้า" value={form.customerCode} />
                            {entityTab === 'IND' ? (
                                <>
                                    <InfoRow label="ชื่อ-นามสกุล" value={form.fullName} />
                                    <InfoRow label="เลขบัตรประชาชน" value={form.cardNumber} />
                                    <InfoRow label="วันเกิด" value={form.birthday} />
                                    <InfoRow label="อายุ" value={form.age} />
                                    <InfoRow label="สัญชาติ" value={form.nationality} />
                                </>
                            ) : (
                                <>
                                    <InfoRow label="ชื่อบริษัท/องค์กร" value={form.fullName} />
                                    <InfoRow label="เลขประจำตัวผู้เสียภาษี" value={form.taxId} />
                                    <InfoRow label="ชื่อผู้บริหาร/ผู้ติดต่อ" value={form.directorName} />
                                    <InfoRow label="ประเภทธุรกิจ" value={form.companyType} />
                                </>
                            )}
                            <InfoRow label="กลุ่มลูกค้า" value={form.customerGroup} />
                            <InfoRow label="เกรดลูกค้า" value={form.customerGrade} />
                            <InfoRow label="เบอร์โทรศัพท์" value={form.mobilePhone} />
                            <InfoRow label="อีเมล" value={form.email} />
                        </div>
                    </section>

                    {/* ข้อมูลที่อยู่ */}
                    <section>
                        <SectionHeader icon={TbMap2} title="ข้อมูลที่อยู่" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {Object.entries(addresses).map(([key, addr]) => (
                                addr && (
                                    <div key={key} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                                        <h4 className="text-xs font-bold text-primary-600 uppercase tracking-widest mb-3 border-b border-primary-100 pb-2">
                                            {key}
                                        </h4>
                                        <div className="space-y-2">
                                            <p className="text-sm text-slate-700 leading-relaxed">
                                                {addr.houseNo} {addr.village && `หมู่บ้าน ${addr.village}`} {addr.soi && `ซอย ${addr.soi}`} {addr.road && `ถนน ${addr.road}`}
                                                <br />
                                                ต.{addr.tambonName} อ.{addr.amphurName} จ.{addr.provinceName} {addr.zipCode}
                                            </p>
                                            {addr.phone && <p className="text-xs text-slate-500 font-medium">โทร: {addr.phone}</p>}
                                        </div>
                                    </div>
                                )
                            ))}
                            {Object.values(addresses).every(a => !a) && (
                                <div className="col-span-2 py-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                    <p className="text-sm text-slate-400 font-medium">ไม่มีข้อมูลที่อยู่</p>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* ข้อมูลการขาย (ถ้ามี) */}
                    <section className="opacity-60">
                        <SectionHeader icon={TbCar} title="ข้อมูลการขายและเครดิต" />
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <InfoRow label="ระดับราคาขาย" value="ระดับ 2" />
                            <InfoRow label="สถานะลูกค้า" value="ทั่วไป/เยี่ยมโชว์รูม" />
                            <InfoRow label="วงเงินเครดิต" value="0.00" />
                        </div>
                    </section>
                </div>

                <div className="bg-slate-50 p-6 border-t border-slate-200 flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={onSave}
                        disabled={saving}
                        className="px-10 py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 shadow-lg shadow-primary-200 transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                    >
                        {saving ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>กำลังบันทึก...</span>
                            </>
                        ) : (
                            <>
                                <TbCheck size={20} />
                                <span>ยืนยันและบันทึกข้อมูล</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CustomerPreviewTab;
