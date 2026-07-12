import { useCallback, useMemo, useState } from 'react';
import { ArrowRightLeft, PackagePlus, Search, Loader2, Boxes } from 'lucide-react';
import { toast } from 'sonner';

import { useStAccessoryStockBalance } from '@/regionAPI/st/st_accessory_stock_balance';
import { useStAccessoryStockMovement } from '@/regionAPI/st/st_accessory_stock_movement';
import { useStSparePartStockBalance } from '@/regionAPI/st/st_spare_part_stock_balance';
import { useStSparePartStockMovement } from '@/regionAPI/st/st_spare_part_stock_movement';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses';
import { usePdMasterAccessory } from '@/regionAPI/pd/pd_master_accessory';
import { usePdMasterSparePart } from '@/regionAPI/pd/pd_master_spare_part';

type Kind = 'accessory' | 'spare_part';

/** ยอดคงเหลือหนึ่งแถวในตาราง — รวมชื่อสินค้าและคลังมาให้แล้ว ไม่ต้องไล่หาเอง */
interface Row {
  id: number;
  itemId: number;
  itemCode: string;
  warehouseId: number;
  warehouseName: string;
  quantity: number;
}

export default function PartsStockPage() {
  const [kind, setKind] = useState<Kind>('accessory');
  const [search, setSearch] = useState('');
  const [dialog, setDialog] = useState<'receive' | 'transfer' | null>(null);

  const warehouses = useStWarehouses();
  const accessories = usePdMasterAccessory();
  const spareParts = usePdMasterSparePart();

  const accBalance = useStAccessoryStockBalance();
  const spBalance = useStSparePartStockBalance();
  const accMovement = useStAccessoryStockMovement();
  const spMovement = useStSparePartStockMovement();

  const isAccessory = kind === 'accessory';
  const balance = isAccessory ? accBalance : spBalance;
  const movement = isAccessory ? accMovement : spMovement;

  const warehouseName = useCallback(
    (id: number) =>
      warehouses.data?.find((w: any) => w.st_warehouses_id === id)?.warehouse_name ?? `คลัง #${id}`,
    [warehouses.data],
  );

  const items: { id: number; code: string }[] = useMemo(
    () =>
      isAccessory
        ? (accessories.data ?? []).map((a: any) => ({ id: a.accessory_id, code: a.product_code }))
        : (spareParts.data ?? []).map((s: any) => ({ id: s.spare_part_id, code: s.product_code })),
    [isAccessory, accessories.data, spareParts.data],
  );

  const itemCode = useCallback(
    (id: number) => items.find((i) => i.id === id)?.code ?? `#${id}`,
    [items],
  );

  const rows: Row[] = useMemo(() => {
    const raw = (balance.data ?? []) as any[];
    return raw.map((b) => {
      const itemId = isAccessory ? b.accessory_id : b.spare_part_id;
      const id = isAccessory ? b.st_accessory_stock_balance_id : b.st_spare_part_stock_balance_id;
      return {
        id,
        itemId,
        itemCode: itemCode(itemId),
        warehouseId: b.warehouse_id,
        warehouseName: warehouseName(b.warehouse_id),
        quantity: b.quantity,
      };
    });
  }, [balance.data, isAccessory, itemCode, warehouseName]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) => r.itemCode.toLowerCase().includes(q) || r.warehouseName.toLowerCase().includes(q),
    );
  }, [rows, search]);

  const total = filtered.reduce((sum, r) => sum + r.quantity, 0);

  return (
    <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">สต็อกอะไหล่และอุปกรณ์เสริม</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            ยอดคงเหลือแยกตามคลัง รับเข้าและย้ายระหว่างคลังได้จากหน้านี้
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setDialog('receive')}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          >
            <PackagePlus className="h-4 w-4" />
            รับเข้าคลัง
          </button>
          <button
            onClick={() => setDialog('transfer')}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-500"
          >
            <ArrowRightLeft className="h-4 w-4" />
            ย้ายระหว่างคลัง
          </button>
        </div>
      </div>

      {/* สลับชนิดสินค้า — ตารางและฟอร์มใช้ชุดเดียวกัน เปลี่ยนแค่แหล่งข้อมูล */}
      <div className="flex flex-wrap items-center gap-2">
        {([
          ['accessory', 'อุปกรณ์เสริม'],
          ['spare_part', 'อะไหล่'],
        ] as const).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setKind(k)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              kind === k
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400'
            }`}
          >
            {label}
          </button>
        ))}

        <div className="relative ml-auto w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหารหัสสินค้า / คลัง"
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-primary-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {balance.loading ? (
          <div className="p-16 text-center text-slate-500">
            <Loader2 className="mx-auto mb-3 h-7 w-7 animate-spin text-primary-500" />
            กำลังโหลดข้อมูล...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <Boxes className="mx-auto mb-3 h-10 w-10 opacity-20" />
            <p className="font-medium">ยังไม่มีสต็อกในคลัง</p>
            <p className="mt-1 text-xs">กด "รับเข้าคลัง" เพื่อเริ่มบันทึกยอด</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                <tr className="text-left">
                  <th className="px-4 py-2.5 font-medium">รหัสสินค้า</th>
                  <th className="px-4 py-2.5 font-medium">คลัง</th>
                  <th className="px-4 py-2.5 text-right font-medium">คงเหลือ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">{r.itemCode}</td>
                    <td className="px-4 py-3 text-slate-700">{r.warehouseName}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">{r.quantity}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-slate-200 bg-slate-50">
                <tr>
                  <td colSpan={2} className="px-4 py-2.5 text-xs font-medium text-slate-500">
                    รวม {filtered.length} รายการ
                  </td>
                  <td className="px-4 py-2.5 text-right text-sm font-bold text-slate-900">{total}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {dialog && (
        <StockDialog
          mode={dialog}
          items={items}
          warehouses={warehouses.data ?? []}
          rows={rows}
          isAccessory={isAccessory}
          submitting={movement.isSubmitting}
          onClose={() => setDialog(null)}
          onSubmit={async (payload) => {
            try {
              if (dialog === 'receive') {
                await movement.receive(payload as any);
                toast.success('รับเข้าคลังเรียบร้อย');
              } else {
                await movement.transfer(payload as any);
                toast.success('ย้ายคลังเรียบร้อย');
              }
              await balance.loadData();
              setDialog(null);
            } catch (e: any) {
              // backend ปฏิเสธพร้อมเหตุผล (เช่น ของไม่พอ) — แสดงตามจริง ไม่กลบด้วยข้อความกลาง ๆ
              toast.error(e?.message || 'ทำรายการไม่สำเร็จ');
            }
          }}
        />
      )}
    </div>
  );
}

// ── ฟอร์มรับเข้า / ย้ายคลัง ────────────────────────────────────────────────────

interface DialogProps {
  mode: 'receive' | 'transfer';
  items: { id: number; code: string }[];
  warehouses: any[];
  rows: Row[];
  isAccessory: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (payload: Record<string, unknown>) => void;
}

const StockDialog = ({
  mode,
  items,
  warehouses,
  rows,
  isAccessory,
  submitting,
  onClose,
  onSubmit,
}: DialogProps) => {
  const [itemId, setItemId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState('1');
  const [warehouseId, setWarehouseId] = useState<number | ''>('');
  const [sourceId, setSourceId] = useState<number | ''>('');
  const [destinationId, setDestinationId] = useState<number | ''>('');

  const fk = isAccessory ? 'accessory_id' : 'spare_part_id';
  const qty = Number(quantity);

  // ยอดที่มีจริงในคลังต้นทาง — บอกก่อนกด ดีกว่าให้ backend ตีกลับ
  const available =
    mode === 'transfer' && itemId !== '' && sourceId !== ''
      ? (rows.find((r) => r.itemId === itemId && r.warehouseId === sourceId)?.quantity ?? 0)
      : null;

  const error =
    itemId === ''
      ? 'เลือกสินค้า'
      : !Number.isFinite(qty) || qty <= 0
        ? 'จำนวนต้องมากกว่า 0'
        : mode === 'receive'
          ? warehouseId === ''
            ? 'เลือกคลังที่รับเข้า'
            : null
          : sourceId === '' || destinationId === ''
            ? 'เลือกคลังต้นทางและปลายทาง'
            : sourceId === destinationId
              ? 'คลังต้นทางและปลายทางต้องต่างกัน'
              : available !== null && qty > available
                ? `คลังต้นทางมีอยู่ ${available} ชิ้น`
                : null;

  const submit = () => {
    if (error) return;
    if (mode === 'receive') {
      onSubmit({ warehouse_id: warehouseId, items: [{ [fk]: itemId, quantity: qty }] });
    } else {
      onSubmit({
        source_warehouse_id: sourceId,
        destination_warehouse_id: destinationId,
        [fk]: itemId,
        quantity: qty,
      });
    }
  };

  const wOptions = warehouses.map((w) => (
    <option key={w.st_warehouses_id} value={w.st_warehouses_id}>
      {w.warehouse_name}
    </option>
  ));

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-sm font-bold text-slate-800">
            {mode === 'receive' ? 'รับเข้าคลัง' : 'ย้ายระหว่างคลัง'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {isAccessory ? 'อุปกรณ์เสริม' : 'อะไหล่'}
          </p>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">สินค้า</label>
            <select
              value={itemId}
              onChange={(e) => setItemId(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            >
              <option value="">— เลือก —</option>
              {items.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.code}
                </option>
              ))}
            </select>
          </div>

          {mode === 'receive' ? (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-500">คลังที่รับเข้า</label>
              <select
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value === '' ? '' : Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
              >
                <option value="">— เลือก —</option>
                {wOptions}
              </select>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500">จากคลัง</label>
                <select
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
                >
                  <option value="">— เลือก —</option>
                  {wOptions}
                </select>
                {available !== null && (
                  <p className="mt-1 text-[11px] text-slate-500">มีอยู่ {available} ชิ้น</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500">ไปคลัง</label>
                <select
                  value={destinationId}
                  onChange={(e) =>
                    setDestinationId(e.target.value === '' ? '' : Number(e.target.value))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
                >
                  <option value="">— เลือก —</option>
                  {wOptions}
                </select>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">จำนวน</label>
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">{error}</p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            ยกเลิก
          </button>
          <button
            onClick={submit}
            disabled={!!error || submitting}
            className="rounded-lg bg-primary-600 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-500 disabled:opacity-50"
          >
            {submitting ? 'กำลังบันทึก...' : mode === 'receive' ? 'รับเข้า' : 'ย้าย'}
          </button>
        </div>
      </div>
    </div>
  );
};
