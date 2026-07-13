import { useEffect, useState } from 'react';
import { TbMapPin } from 'react-icons/tb';
import { FormField as Field, InputField } from '@/components/forms';
import { ctmCustomersAPI } from '@/regionAPI/ctm/ctm_customers/api';
import { DetailModalShell } from './DetailModalShell';

export type GuarantorAddressModalProps = {
  isOpen: boolean;
  onClose: () => void;
  customerCode: string;
  /** fallback เมื่อยังโหลดลูกค้าไม่สำเร็จ — มักเป็นชื่อจากแถวผู้ค้ำ */
  fallbackName?: string;
};

type AddressView = {
  customerCode: string;
  addressUsed: string;
  prefix: string;
  firstName: string;
  lastName: string;
  houseNo: string;
  roadVillage: string;
  tambonName: string;
  amphurCode: string;
  amphurName: string;
  provinceCode: string;
  provinceName: string;
  zipCode: string;
  phone: string;
};

const emptyView = (customerCode = '', fallbackName = ''): AddressView => ({
  customerCode,
  addressUsed: '',
  prefix: '',
  firstName: fallbackName,
  lastName: '',
  houseNo: '',
  roadVillage: '',
  tambonName: '',
  amphurCode: '',
  amphurName: '',
  provinceCode: '',
  provinceName: '',
  zipCode: '',
  phone: '',
});

const str = (v: unknown) => (v == null ? '' : String(v).trim());

const GuarantorAddressModal = ({
  isOpen,
  onClose,
  customerCode,
  fallbackName = '',
}: GuarantorAddressModalProps) => {
  const [view, setView] = useState<AddressView>(() => emptyView(customerCode, fallbackName));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const code = customerCode.trim();
    setView(emptyView(code, fallbackName));
    if (!code) return;

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const customers = await ctmCustomersAPI.listCustomers(code);
        const customer =
          customers.find((c) => c.customerCode === code) ?? customers[0] ?? null;

        if (!customer) {
          if (!cancelled) setView(emptyView(code, fallbackName));
          return;
        }

        const addresses = await ctmCustomersAPI.listAddresses(customer.id);
        const addr = addresses[0] ?? {};

        const road = str(addr.road);
        const village = str(addr.village);
        const roadVillage = [road, village].filter(Boolean).join(' ');

        if (cancelled) return;
        setView({
          customerCode: customer.customerCode || code,
          addressUsed: str(addr.addressType ?? addr.address_type) || '1',
          prefix: customer.namePrefix || '',
          firstName: customer.firstName || '',
          lastName: customer.lastName || '',
          houseNo: str(addr.houseNo ?? addr.house_no),
          roadVillage,
          tambonName: str(addr.tambonName ?? addr.tambon_name),
          amphurCode: str(addr.amphurCode ?? addr.amphur_code),
          amphurName: str(addr.amphurName ?? addr.amphur_name),
          provinceCode: str(addr.provinceCode ?? addr.province_code),
          provinceName: str(addr.provinceName ?? addr.province_name),
          zipCode: str(addr.zipCode ?? addr.zip_code),
          phone: str(addr.phone),
        });
      } catch {
        if (!cancelled) setView(emptyView(code, fallbackName));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, customerCode, fallbackName]);

  return (
    <DetailModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="รายละเอียดผู้ค้ำประกัน"
      subtitle="ข้อมูลที่อยู่และรายละเอียดผู้ค้ำ"
      icon={<TbMapPin className="w-6 h-6" />}
      widthClass="max-w-[720px]"
      footer={(
        <button
          type="button"
          onClick={onClose}
          className="ml-auto inline-flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white rounded-xl hover:bg-slate-900 text-sm font-semibold transition-colors"
        >
          ปิด
        </button>
      )}
    >
      <div className={`space-y-5 ${loading ? 'opacity-60 pointer-events-none' : ''}`}>
        <div className="grid grid-cols-1 sm:grid-cols-[1.2fr_0.5fr_1.6fr] gap-4">
          <Field label="รหัสลูกค้า">
            <InputField hideLabel value={view.customerCode} disabled placeholder="รหัสลูกค้า" />
          </Field>
          <Field label="ที่อยู่ที่ใช้">
            <InputField hideLabel value={view.addressUsed} disabled placeholder="-" className="text-center" />
          </Field>
          <Field label="ชื่อ-สกุล">
            <div className="grid grid-cols-[72px_1fr_1fr] gap-2">
              <InputField hideLabel value={view.prefix} disabled placeholder="คำนำหน้า" />
              <InputField hideLabel value={view.firstName} disabled placeholder="ชื่อ" />
              <InputField hideLabel value={view.lastName} disabled placeholder="นามสกุล" />
            </div>
          </Field>
        </div>

        <div className="border-t border-slate-100 pt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="บ้านเลขที่">
              <InputField hideLabel value={view.houseNo} disabled placeholder="บ้านเลขที่" />
            </Field>
            <Field label="ถนน/หมู่บ้าน">
              <InputField hideLabel value={view.roadVillage} disabled placeholder="ถนน/หมู่บ้าน" />
            </Field>
          </div>

          <Field label="ตำบล">
            <InputField hideLabel value={view.tambonName} disabled placeholder="ตำบล" />
          </Field>

          <Field label="อำเภอ">
            <div className="grid grid-cols-[120px_1fr] gap-2">
              <InputField hideLabel value={view.amphurCode} disabled placeholder="รหัส" className="text-center" />
              <InputField hideLabel value={view.amphurName} disabled placeholder="อำเภอ" />
            </div>
          </Field>

          <Field label="จังหวัด">
            <div className="grid grid-cols-[120px_1fr] gap-2">
              <InputField hideLabel value={view.provinceCode} disabled placeholder="รหัส" className="text-center" />
              <InputField hideLabel value={view.provinceName} disabled placeholder="จังหวัด" />
            </div>
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="รหัสไปรษณีย์">
              <InputField hideLabel value={view.zipCode} disabled placeholder="รหัสไปรษณีย์" />
            </Field>
            <Field label="โทรศัพท์">
              <InputField hideLabel value={view.phone} disabled placeholder="โทรศัพท์" />
            </Field>
          </div>
        </div>
      </div>
    </DetailModalShell>
  );
};

export default GuarantorAddressModal;
