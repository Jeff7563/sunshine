import { useState, useEffect, useMemo, useRef } from 'react';
import { type Dispatch, type SetStateAction } from 'react';
import { TbChevronLeft, TbChevronRight, TbPlus, TbCheck } from 'react-icons/tb';
import { Button } from '@/components';
import type { ReceiveVehicleFormData, ReceiveVehicleItem } from '@/regionAPI/st/st_stock_receive/types';
import VehicleFormSections from './VehicleFormSections';
import VehicleListTable from './VehicleListTable';
import VehicleAccessoriesTable from './VehicleAccessoriesTable';
import { BodyText } from '@/components/data-display/Typography';

const getTaxInvoiceKey = (v: ReceiveVehicleItem) => {
  const tax = (v.tax_invoice_no || '').trim();
  if (tax) return tax;
  const inv = (v.invoice_no || '').trim();
  if (inv) return inv;
  return 'ไม่ระบุเลขใบกำกับ';
};

const buildTaxInvoiceOptions = (vehicleList: ReceiveVehicleItem[]) => {
  const keys = new Set<string>();
  vehicleList.forEach((v) => keys.add(getTaxInvoiceKey(v)));
  keys.delete('ไม่ระบุเลขใบกำกับ');
  return [
    { value: 'all', label: 'แสดงทั้งหมด' },
    ...Array.from(keys).sort().map((inv) => ({ value: inv, label: inv })),
  ];
};

type Props = {
  receiveCondition: string;
  vehicleForm: ReceiveVehicleFormData;
  setVehicleForm: Dispatch<SetStateAction<ReceiveVehicleFormData>>;
  vehicleList: ReceiveVehicleItem[];
  setVehicleList?: Dispatch<SetStateAction<ReceiveVehicleItem[]>>;
  editingVehicleId: number | null;
  brands?: any[];
  models?: any[];
  colors?: any[];
  storages?: any[];
  productTypeOptions?: { value: string | number; label: string }[];
  onOpenBrandModal: () => void;
  onOpenModelModal: () => void;
  onOpenColorModal: () => void;
  onOpenStorageModal: () => void;
  onOpenInvoiceIssuerModal: () => void;
  onAddVehicle: () => void;
  onUpdateVehicle: (vehicleId: number) => void;
  onEditVehicle: (v: ReceiveVehicleItem) => void;
  onDeleteVehicle: (id: number) => void;
  onCancelEditVehicle: () => void;
  onStartNewVehicle?: () => void;
  onBrowseVehicleChange?: (vehicleId: number | null) => void;
  onChassisBlur?: () => void;
  chassisStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
  onEngineBlur?: () => void;
  engineStatus?: 'duplicate-unsold' | 'duplicate-sold' | null;
  isReadOnly?: boolean;
  activeTab?: 'vehicle_form' | 'vehicle_list';
};

const vehicleToForm = (v: ReceiveVehicleItem): ReceiveVehicleFormData => ({
  chassis_no: v.chassis_no,
  engine_no: v.engine_no,
  license_plate: v.license_plate ?? '',
  brand: v.brand,
  model_desc: v.model_desc,
  sub_model: v.sub_model ?? '',
  color: v.color,
  type_code: v.type_code ?? '',
  engine_size: v.engine_size,
  manufacture_year: v.manufacture_year,
  mileage: v.mileage,
  Tax_Expire_Dat: v.Tax_Expire_Dat ?? '',
  registration_date: v.registration_date,
  location: v.location,
  sale_price_vat: v.sale_price_vat,
  cost_before_vat: v.cost_before_vat ?? 0,
  cost_vat: v.cost_vat ?? 0,
  cost_total: v.cost_total ?? 0,
  repair_before_vat: v.repair_before_vat ?? 0,
  repair_vat: v.repair_vat ?? 0,
  repair_total: v.repair_total ?? 0,
  total_before_vat: v.total_before_vat ?? 0,
  total_vat: v.total_vat ?? 0,
  total_cost: v.total_cost ?? 0,
  tax_invoice_no: v.tax_invoice_no ?? '',
  tax_invoice_date: v.tax_invoice_date ?? '',
  transfer_no: v.transfer_no ?? '',
  transfer_date: v.transfer_date ?? '',
  credit_note_no: v.credit_note_no ?? '',
  credit_note_date: v.credit_note_date ?? '',
  product_type: v.product_type ?? '',
  receive_condition: v.receive_condition ?? '',
  current_status: v.current_status ?? '',
  invoice_no: v.invoice_no,
  invoice_date: v.invoice_date,
  invoice_issuer_name: v.invoice_issuer_name,
  source_from: v.source_from ?? '',
  vehicle_source: v.vehicle_source ?? '',
  incoming_condition: v.incoming_condition ?? '',
  outgoing_grade: v.outgoing_grade ?? '',
  accessories: v.accessories ?? [],
  remark: v.remark ?? '',
  stock_status: v.stock_status,
  aging_days: v.aging_days,
  created_by: v.created_by,
  created_date: v.created_date,
  contract_no: v.contract_no,
});

const VehicleTabContent = ({
  receiveCondition,
  vehicleForm,
  setVehicleForm,
  vehicleList,
  setVehicleList,
  editingVehicleId,
  brands,
  models,
  colors,
  storages,
  productTypeOptions,
  onOpenBrandModal,
  onOpenModelModal,
  onOpenColorModal,
  onOpenStorageModal,
  onOpenInvoiceIssuerModal,
  onAddVehicle,
  onUpdateVehicle,
  onCancelEditVehicle,
  onStartNewVehicle,
  onBrowseVehicleChange,
  onChassisBlur,
  chassisStatus,
  onEngineBlur,
  engineStatus,
  isReadOnly = false,
}: Props) => {
  const [filterTaxInvoice, setFilterTaxInvoice] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isNewVehicleMode, setIsNewVehicleMode] = useState(false);
  const prevListLen = useRef(vehicleList.length);
  const skipFormLoadRef = useRef(false);

  const filteredList = useMemo(() => {
    if (filterTaxInvoice === 'all') return vehicleList;
    return vehicleList.filter((v) => getTaxInvoiceKey(v) === filterTaxInvoice);
  }, [vehicleList, filterTaxInvoice]);

  const taxInvoiceOptions = useMemo(() => buildTaxInvoiceOptions(vehicleList), [vehicleList]);

  useEffect(() => {
    if (vehicleList.length > prevListLen.current && filterTaxInvoice === 'all') {
      setIsNewVehicleMode(false);
      setCurrentIndex(Math.max(0, vehicleList.length - 1));
    }
    prevListLen.current = vehicleList.length;
  }, [vehicleList.length, filterTaxInvoice]);

  useEffect(() => {
    if (currentIndex >= filteredList.length) {
      setCurrentIndex(Math.max(0, filteredList.length - 1));
    }
  }, [filteredList.length, currentIndex]);

  useEffect(() => {
    if (skipFormLoadRef.current) {
      skipFormLoadRef.current = false;
      return;
    }
    if (filteredList.length === 0) {
      setIsNewVehicleMode(true);
      return;
    }
    if (isNewVehicleMode) return;
    const current = filteredList[currentIndex];
    if (!current) return;
    setVehicleForm(vehicleToForm(current));
  }, [currentIndex, filteredList, isNewVehicleMode, setVehicleForm]);

  const currentVehicle = filteredList[currentIndex];
  const isBrowseMode = vehicleList.length > 0 && !isNewVehicleMode && !!currentVehicle;

  useEffect(() => {
    if (isNewVehicleMode) {
      onBrowseVehicleChange?.(null);
      return;
    }
    onBrowseVehicleChange?.(currentVehicle?.id ?? null);
  }, [currentVehicle?.id, isNewVehicleMode, onBrowseVehicleChange]);

  const goPrev = () => {
    setIsNewVehicleMode(false);
    setCurrentIndex((i) => Math.max(0, i - 1));
  };

  const goNext = () => {
    setIsNewVehicleMode(false);
    setCurrentIndex((i) => Math.min(filteredList.length - 1, i + 1));
  };

  const handleFilterChange = (val: string) => {
    setFilterTaxInvoice(val);
    setCurrentIndex(0);
    setIsNewVehicleMode(false);
    if (val === 'all') {
      if (vehicleList[0]) setVehicleForm(vehicleToForm(vehicleList[0]));
      return;
    }
    const nextList = vehicleList.filter((v) => getTaxInvoiceKey(v) === val);
    if (nextList[0]) setVehicleForm(vehicleToForm(nextList[0]));
  };

  const handleAccessoriesChange = (accessories: ReceiveVehicleFormData['accessories']) => {
    setVehicleForm((prev) => ({ ...prev, accessories }));
    if (!setVehicleList || !currentVehicle || isNewVehicleMode) return;
    setVehicleList((prev) =>
      prev.map((v) => (v.id === currentVehicle.id ? { ...v, accessories } : v)),
    );
  };

  if (isReadOnly) {
    return (
      <div className="bg-transparent flex flex-col gap-4">
        <VehicleListTable
          vehicleList={vehicleList}
          editingVehicleId={editingVehicleId}
          onEditVehicle={() => {}}
          onDeleteVehicle={() => {}}
          isReadOnly={isReadOnly}
        />
      </div>
    );
  }

  return (
    <div className="bg-transparent flex flex-col gap-4">
      {filterTaxInvoice !== 'all' && filteredList.length === 0 && vehicleList.length > 0 && (
        <div className="p-3 text-center text-sm text-slate-500 bg-amber-50 border border-amber-100 rounded-lg">
          ไม่พบรถในเลขใบกำกับ "{filterTaxInvoice}"
        </div>
      )}

      {(filteredList.length > 0 || isNewVehicleMode || vehicleList.length === 0) && (
        <>
          <VehicleFormSections
            condition={receiveCondition}
            vehicleForm={vehicleForm}
            setVehicleForm={setVehicleForm}
            editingVehicleId={isBrowseMode ? currentVehicle?.id ?? null : editingVehicleId}
            brands={brands}
            models={models}
            colors={colors}
            storages={storages}
            productTypeOptions={productTypeOptions}
            onOpenBrandModal={onOpenBrandModal}
            onOpenModelModal={onOpenModelModal}
            onOpenColorModal={onOpenColorModal}
            onOpenStorageModal={onOpenStorageModal}
            onOpenInvoiceIssuerModal={onOpenInvoiceIssuerModal}
            onAddVehicle={onAddVehicle}
            onCancelEditVehicle={onCancelEditVehicle}
            onChassisBlur={onChassisBlur}
            chassisStatus={chassisStatus}
            onEngineBlur={onEngineBlur}
            engineStatus={engineStatus}
            showAddButton={false}
          />

          <VehicleAccessoriesTable
            accessories={vehicleForm.accessories || []}
            onChange={handleAccessoriesChange}
            isReadOnly={isReadOnly}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200">
            {vehicleList.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <BodyText as="span" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                    กรองใบกำกับ:
                  </BodyText>
                  <select
                    value={filterTaxInvoice}
                    onChange={(e) => handleFilterChange(e.target.value)}
                    className="text-xs border border-slate-300 rounded-lg px-2 py-1.5 bg-white min-w-[160px] outline-none focus:border-primary-400"
                  >
                    {taxInvoiceOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  {filterTaxInvoice !== 'all' && (
                    <BodyText as="span" className="text-[11px] text-indigo-600 font-medium">
                      ({filteredList.length} คัน)
                    </BodyText>
                  )}
                </div>

                {!isNewVehicleMode && filteredList.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goPrev}
                      disabled={currentIndex <= 0}
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      title="รถคันก่อนหน้า"
                    >
                      <TbChevronLeft size={16} />
                    </button>
                    <div className="text-center min-w-[90px]">
                      <BodyText as="p" className="text-[10px] text-slate-500 leading-none">รายการรับรถ</BodyText>
                      <BodyText as="p" className="text-sm font-bold text-slate-800 leading-tight">
                        {currentIndex + 1} / {filteredList.length}
                      </BodyText>
                    </div>
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={currentIndex >= filteredList.length - 1}
                      className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      title="รถคันถัดไป"
                    >
                      <TbChevronRight size={16} />
                    </button>
                  </div>
                )}

                {isBrowseMode && currentVehicle && (
                  <BodyText as="span" className="text-xs text-slate-500 truncate max-w-[220px]">
                    <span className="font-medium text-slate-700">{currentVehicle.chassis_no}</span>
                    <span className="ml-1 text-indigo-600">({getTaxInvoiceKey(currentVehicle)})</span>
                  </BodyText>
                )}

                {onStartNewVehicle && (
                  <Button
                    variant="outline"
                    size="sm"
                    icon={TbPlus}
                    onClick={() => {
                      skipFormLoadRef.current = true;
                      setIsNewVehicleMode(true);
                      onStartNewVehicle();
                    }}
                    className="h-8 text-xs"
                  >
                    เพิ่มรถใหม่
                  </Button>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 ml-auto">
              {isBrowseMode && currentVehicle && (
                <Button
                  variant="success"
                  size="lg"
                  icon={TbCheck}
                  onClick={() => onUpdateVehicle(currentVehicle.id)}
                  disabled={
                    !vehicleForm.chassis_no ||
                    !vehicleForm.engine_no ||
                    chassisStatus === 'duplicate-unsold' ||
                    engineStatus === 'duplicate-unsold'
                  }
                  className="min-w-[180px] justify-center"
                >
                  บันทึกการแก้ไข
                </Button>
              )}
              {(vehicleList.length === 0 || isNewVehicleMode) && (
                <Button
                  variant="primary"
                  size="lg"
                  icon={TbPlus}
                  onClick={() => {
                    onAddVehicle();
                    skipFormLoadRef.current = true;
                    setIsNewVehicleMode(false);
                  }}
                  disabled={
                    !vehicleForm.chassis_no ||
                    !vehicleForm.engine_no ||
                    chassisStatus === 'duplicate-unsold' ||
                    engineStatus === 'duplicate-unsold'
                  }
                  className="min-w-[200px] justify-center"
                >
                  เพิ่มรถลงรายการ
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default VehicleTabContent;
