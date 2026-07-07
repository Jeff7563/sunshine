import { LookupModal } from '@/components';
import { TbPlus } from 'react-icons/tb';

interface ReceiveLookupModalsProps {
  // Branch
  branchModalOpen: boolean;
  onCloseBranch: () => void;
  activeBranches: Record<string, any>[];
  onSelectBranch: (row: Record<string, any>) => void;
  // Warehouse
  warehouseModalOpen: boolean;
  onCloseWarehouse: () => void;
  activeWarehouses: Record<string, any>[];
  onSelectWarehouse: (row: Record<string, any>) => void;
  // Creditor
  creditorModalOpen: boolean;
  onCloseCreditor: () => void;
  creditorOptions: Record<string, any>[];
  onSelectCreditor: (row: Record<string, any>) => void;
  onAddNewCreditor?: () => void;
  // Invoice Issuer
  invoiceIssuerModalOpen?: boolean;
  onCloseInvoiceIssuer?: () => void;
  onSelectInvoiceIssuer?: (row: Record<string, any>) => void;
  // Brand
  brandModalOpen: boolean;
  onCloseBrand: () => void;
  brands: Record<string, any>[];
  onSelectBrand: (row: Record<string, any>) => void;
  // Model
  modelModalOpen: boolean;
  onCloseModel: () => void;
  modelLookupData: Record<string, any>[];
  selectedBrand: string;
  onSelectModel: (row: Record<string, any>) => void;
  // Color
  colorModalOpen: boolean;
  onCloseColor: () => void;
  colors: Record<string, any>[];
  onSelectColor: (row: Record<string, any>) => void;
  // Storage
  storageModalOpen: boolean;
  onCloseStorage: () => void;
  onSelectStorage: (row: Record<string, any>) => void;
}

const ReceiveLookupModals = ({
  branchModalOpen,
  onCloseBranch,
  activeBranches,
  onSelectBranch,
  warehouseModalOpen,
  onCloseWarehouse,
  activeWarehouses,
  onSelectWarehouse,
  creditorModalOpen,
  onCloseCreditor,
  creditorOptions,
  onSelectCreditor,
  onAddNewCreditor,
  invoiceIssuerModalOpen = false,
  onCloseInvoiceIssuer,
  onSelectInvoiceIssuer,
  brandModalOpen,
  onCloseBrand,
  brands,
  onSelectBrand,
  modelModalOpen,
  onCloseModel,
  modelLookupData,
  selectedBrand,
  onSelectModel,
  colorModalOpen,
  onCloseColor,
  colors,
  onSelectColor,
  storageModalOpen,
  onCloseStorage,
  onSelectStorage,
}: ReceiveLookupModalsProps) => {
  return (
    <>
      <LookupModal
        open={branchModalOpen}
        title="เลือกสาขา"
        columns={[
          { key: 'branch_code', label: 'รหัสสาขา', width: '120px' },
          { key: 'branch_name', label: 'ชื่อสาขา' },
          { key: 'address', label: 'ที่อยู่' },
        ]}
        data={activeBranches.map((b) => ({ ...b, id: b.id }))}
        onSelect={onSelectBranch}
        onClose={onCloseBranch}
      />
      <LookupModal
        open={warehouseModalOpen}
        title="เลือกคลังสินค้า"
        columns={[
          { key: 'warehouse_code', label: 'รหัสคลัง', width: '120px' },
          { key: 'warehouse_name', label: 'ชื่อคลัง' },
          { key: 'branch_name', label: 'สาขา' },
        ]}
        data={activeWarehouses.map((w) => ({ ...w, id: w.id }))}
        onSelect={onSelectWarehouse}
        onClose={onCloseWarehouse}
      />
      <LookupModal
        open={creditorModalOpen}
        title="เลือกเจ้าหนี้"
        columns={[
          { key: 'creditor_code', label: 'รหัสเจ้าหนี้', width: '140px' },
          { key: 'creditor_name', label: 'ชื่อบริษัทเจ้าหนี้' },
        ]}
        data={creditorOptions}
        onSelect={onSelectCreditor}
        onClose={onCloseCreditor}
        headerActions={
          onAddNewCreditor && (
            <button
              onClick={onAddNewCreditor}
              className="flex items-center gap-1.5 text-[13px] font-bold text-primary-600 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-colors border border-primary-200"
            >
              <TbPlus size={14} /> เพิ่มเจ้าหนี้ใหม่
            </button>
          )
        }
      />
      {invoiceIssuerModalOpen && onCloseInvoiceIssuer && onSelectInvoiceIssuer && (
        <LookupModal
          open={invoiceIssuerModalOpen}
          title="เลือกผู้ออกใบกำกับภาษี"
          columns={[
            { key: 'creditor_code', label: 'รหัสเจ้าหนี้', width: '140px' },
            { key: 'creditor_name', label: 'ชื่อผู้ออกใบกำกับภาษี' },
          ]}
          data={creditorOptions}
          onSelect={onSelectInvoiceIssuer}
          onClose={onCloseInvoiceIssuer}
          headerActions={
            onAddNewCreditor && (
              <button
                onClick={onAddNewCreditor}
                className="flex items-center gap-1.5 text-[13px] font-bold text-primary-600 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-colors border border-primary-200"
              >
                <TbPlus size={14} /> เพิ่มเจ้าหนี้ใหม่
              </button>
            )
          }
        />
      )}
      <LookupModal
        open={brandModalOpen}
        title="เลือกยี่ห้อ"
        columns={[
          { key: 'brand_code', label: 'รหัสยี่ห้อ', width: '120px' },
          { key: 'brand_name', label: 'ชื่อยี่ห้อ' },
        ]}
        data={brands.map((b: Record<string, any>) => ({
          brand_id: b.brand_id,
          brand_code: `B-${b.brand_id}`,
          brand_name: b.brand_name,
        }))}
        onSelect={onSelectBrand}
        onClose={onCloseBrand}
      />
      <LookupModal
        open={modelModalOpen}
        title="เลือกรุ่นสินค้าย่อย"
        columns={[
          { key: 'model_code', label: 'รหัสรุ่น', width: '120px' },
          { key: 'model_name', label: 'ชื่อรุ่น' },
          { key: 'brand_name', label: 'ยี่ห้อ' },
        ]}
        data={selectedBrand ? modelLookupData.filter((m) => m.brand_name === selectedBrand) : modelLookupData}
        onSelect={onSelectModel}
        onClose={onCloseModel}
      />
      <LookupModal
        open={colorModalOpen}
        title="เลือกสี"
        columns={[
          { key: 'color_code', label: 'รหัสสี', width: '120px' },
          { key: 'color_name', label: 'ชื่อสี' },
        ]}
        data={colors.map((c: Record<string, any>) => ({
          color_id: c.color_id,
          color_code: `C-${c.color_id}`,
          color_name: c.color_name,
        }))}
        onSelect={onSelectColor}
        onClose={onCloseColor}
      />
      <LookupModal
        open={storageModalOpen}
        title="เลือกสถานที่เก็บรถ"
        columns={[
          { key: 'warehouse_code', label: 'รหัสคลัง', width: '120px' },
          { key: 'warehouse_name', label: 'ชื่อคลัง' },
        ]}
        data={activeWarehouses.map((w) => ({ ...w, id: w.id }))}
        onSelect={onSelectStorage}
        onClose={onCloseStorage}
      />
    </>
  );
};

export default ReceiveLookupModals;
