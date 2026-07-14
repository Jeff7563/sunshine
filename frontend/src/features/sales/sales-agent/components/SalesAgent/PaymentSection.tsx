import { SectionTitle } from "@/components";
import React, { useState } from "react";
import { createPortal } from "react-dom";
import { inputCls, readOnlyCls } from "../../../components/SalesUI";
import { TbX } from "react-icons/tb";
import { FaPlus, FaTrash, FaEye } from "react-icons/fa6";
import DatePicker from "@/components/forms/DatePicker";
import Button from "@/components/forms/Button";

/** รองรับค่า vatType จาก vat_types API (code / id / ชื่อไทย) */
const isVatIncluded = (vatType: unknown) => {
  const v = String(vatType ?? "").trim().toLowerCase();
  if (!v) return false;
  if (v === "include" || v === "included" || v === "i") return true;
  if (v === "exclude" || v === "excluded" || v === "e") return false;
  if (v.includes("รวม") && !v.includes("แยก")) return true;
  return false;
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex flex-col">
    <span className="text-xs font-bold text-gray-500 mb-1">{label}</span>
    <div className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-900">
      {value}
    </div>
  </div>
);

const AssetDetailsModal = ({ open, onClose, data }: any) => {
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <SectionTitle as="h3" className="text-lg font-bold text-gray-900">
            รายละเอียดทรัพย์สิน
          </SectionTitle>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-xl transition-colors"
          >
            <TbX size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            <DetailRow label="เลขตัวถัง" value={data?.chassisNo || "-"} />
            <DetailRow label="เลขเครื่องยนต์" value={data?.engineNo || "-"} />
            <DetailRow label="ยี่ห้อ" value={data?.brand || "-"} />
            <DetailRow label="รุ่น" value={data?.model || "-"} />
            <DetailRow label="แบบ" value={data?.type || "-"} />
            <DetailRow label="สี" value={data?.color || "-"} />
            <DetailRow label="ขนาด(ซีซี)" value={data?.cc || "0"} />
            <DetailRow label="สถานะ(N,O)" value={data?.status || "-"} />
            <DetailRow label="เลขอ้างอิง" value={data?.refNo || "-"} />
            <DetailRow label="เลขกุญแจ" value={data?.keyNo || "-"} />
            <DetailRow label="สาขา" value={data?.branch || "-"} />
            <DetailRow
              label="ราคาขาย"
              value={
                data?.salePrice
                  ? Number(data.salePrice).toLocaleString("th-TH", {
                      minimumFractionDigits: 2,
                    })
                  : "-"
              }
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex justify-end bg-gray-50/50">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-900 hover:bg-primary-500 text-primary-text font-bold rounded-xl transition-colors shadow-sm"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export const PaymentSection = ({ formData, setField }: any) => {
  const [selectedAsset, setSelectedAsset] = useState<any>(null);
  const [selectedRowId, setSelectedRowId] = useState<number | null>(null);
  const gridInputCls =
    "w-full bg-transparent border-0 outline-none focus:ring-2 focus:ring-gray-300 rounded px-2 py-1.5 transition-shadow text-sm";
  const gridReadOnlyCls = "w-full bg-transparent px-2 py-1.5 text-sm";

  const handleAddRow = () => {
    setField("paymentItems", [
      ...(formData.paymentItems || []),
      {
        id: Date.now(),
        chassisNo: "",
        productCode: "",
        salePrice: 0,
        productValue: 0,
        vat: 0,
        salePriceIncVat: 0,
        vatRate: formData.vatRate ?? 0,
        remark: "",
        creditNote: "",
      },
    ]);
  };

  const handleRemoveRow = () => {
    if (!selectedRowId) return;
    setField(
      "paymentItems",
      (formData.paymentItems ?? []).filter(
        (item: any) => item.id !== selectedRowId,
      ),
    );
    setSelectedRowId(null);
  };

  const handleViewDetails = () => {
    if (!selectedRowId) return;
    const item = (formData.paymentItems ?? []).find(
      (r: any) => r.id === selectedRowId,
    );
    if (item) setSelectedAsset(item);
  };

  const rows: any[] = formData.paymentItems ?? [];
  const totalSalePrice = rows.reduce(
    (s, r) => s + (Number(r.salePrice) || 0),
    0,
  );
  const vatRate = Number(formData.vatRate) || 0;
  const totalProductValue =
    isVatIncluded(formData.vatType)
      ? Math.round((totalSalePrice / (1 + vatRate / 100)) * 100) / 100
      : totalSalePrice;
  const totalVat =
    Math.round(((totalProductValue * vatRate) / 100) * 100) / 100;
  const fmt = (n: number) =>
    n.toLocaleString("th-TH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const summaryFields = [
    {
      label: "เลขที่ใบกำกับ",
      field: "taxInvoiceNo",
      type: "text",
      value: formData.taxInvoiceNo ?? "",
      isInput: true,
    },
    {
      label: "วันที่ใบกำกับ",
      field: "taxInvoiceDate",
      type: "date",
      value: formData.taxInvoiceDate ?? "",
      isInput: true,
    },
    {
      label: "รวมราคาขาย",
      field: "",
      type: "",
      value: `฿${fmt(totalSalePrice)}`,
      isInput: false,
    },
    {
      label: "มูลค่าสินค้า",
      field: "",
      type: "",
      value: `฿${fmt(totalProductValue)}`,
      isInput: false,
    },
    {
      label: "ภาษีมูลค่าเพิ่ม",
      field: "",
      type: "",
      value: `฿${fmt(totalVat)}`,
      isInput: false,
    },
    {
      label: "ชำระแล้ว",
      field: "paidAmount",
      type: "number",
      value: String(formData.paidAmount ?? 0),
      isInput: true,
    },
  ];

  return (
    <div className="pb-6 mb-6 border-b border-gray-200 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <SectionTitle as="h3" className="text-sm font-bold text-gray-900">
            รายการสินค้า
          </SectionTitle>
          <p className="text-xs text-gray-500 mt-1">
            บันทึกตัวเลขตัวถังและราคาขาย
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-white">
        <table className="w-full text-sm" style={{ minWidth: "1000px" }}>
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="px-3 py-3 w-10 text-center text-xs font-bold text-gray-500" />
              {[
                "เลขตัวถัง",
                "รหัสคลังสินค้า",
                "ราคาขาย",
                "มูลค่าสินค้า",
                "ภาษีมูลค่าเพิ่ม",
                "ราคาขายรวมภาษี",
                "อัตราภาษี",
                "หมายเหตุ",
                "ใบลดหนี้",
              ].map((h) => (
                <th
                  key={h}
                  className="px-3 py-3 text-left text-xs font-bold text-gray-500 tracking-wide uppercase whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row: any, idx: number) => {
              const rowVatRate = Number(row.vatRate ?? formData.vatRate) || 0;
              const salePrice = Number(row.salePrice) || 0;
              const productValue =
                isVatIncluded(formData.vatType)
                  ? Math.round((salePrice / (1 + rowVatRate / 100)) * 100) / 100
                  : salePrice;
              const vat =
                Math.round(((productValue * rowVatRate) / 100) * 100) / 100;
              const salePriceIncVat =
                isVatIncluded(formData.vatType)
                  ? salePrice
                  : Math.round((salePrice + vat) * 100) / 100;

              const updateRow = (patch: Record<string, unknown>) =>
                setField(
                  "paymentItems",
                  (formData.paymentItems ?? []).map((item: any, i: number) =>
                    i === idx ? { ...item, ...patch } : item,
                  ),
                );

              return (
                <tr
                  key={row.id}
                  onClick={() => setSelectedRowId(row.id)}
                  className={`hover:bg-gray-50/50 group transition-colors cursor-pointer ${selectedRowId === row.id ? "bg-blue-50/50" : ""}`}
                >
                  <td className="px-2 py-1 text-center">
                    <input
                      type="radio"
                      name="selectedRow"
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500 cursor-pointer"
                      checked={selectedRowId === row.id}
                      onChange={() => setSelectedRowId(row.id)}
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      type="text"
                      className={`${gridInputCls} font-normal`}
                      style={{ minWidth: "130px" }}
                      placeholder="-"
                      value={row.chassisNo ?? ""}
                      onChange={(e) =>
                        updateRow({ chassisNo: e.target.value })
                      }
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      type="text"
                      className={gridInputCls}
                      style={{ minWidth: "110px" }}
                      placeholder="-"
                      value={row.productCode ?? ""}
                      onChange={(e) =>
                        updateRow({ productCode: e.target.value })
                      }
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      type="text"
                      min={0}
                      className={`${gridInputCls} text-right font-normal text-primary-600`}
                      style={{ minWidth: "110px" }}
                      value={row.salePrice || ""}
                      placeholder="0.00"
                      onChange={(e) =>
                        updateRow({
                          salePrice:
                            Number(
                              String(e.target.value).replace(/[^0-9.]/g, ""),
                            ) || 0,
                        })
                      }
                    />
                  </td>
                  <td className="px-2 py-1">
                    <div
                      className={`${gridReadOnlyCls} text-right tabular-nums text-gray-500`}
                      style={{ minWidth: "110px" }}
                    >
                      {productValue.toLocaleString("th-TH", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </td>
                  <td className="px-2 py-1">
                    <div
                      className={`${gridReadOnlyCls} text-right tabular-nums text-gray-500`}
                      style={{ minWidth: "100px" }}
                    >
                      {vat.toLocaleString("th-TH", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </td>
                  <td className="px-2 py-1">
                    <div
                      className={`${gridReadOnlyCls} text-right tabular-nums font-bold text-gray-900 bg-gray-50/50 rounded`}
                      style={{ minWidth: "120px" }}
                    >
                      {salePriceIncVat.toLocaleString("th-TH", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                  </td>
                  <td className="px-2 py-1">
                    <input
                      type="text"
                      min={0}
                      max={100}
                      className={`${gridInputCls} text-right`}
                      style={{ minWidth: "70px" }}
                      value={row.vatRate ?? formData.vatRate ?? 7}
                      onChange={(e) =>
                        updateRow({
                          vatRate:
                            Number(
                              String(e.target.value).replace(/[^0-9.]/g, ""),
                            ) || 0,
                        })
                      }
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      type="text"
                      className={gridInputCls}
                      style={{ minWidth: "120px" }}
                      placeholder="-"
                      value={row.remark ?? ""}
                      onChange={(e) => updateRow({ remark: e.target.value })}
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      type="text"
                      className={gridInputCls}
                      style={{ minWidth: "110px" }}
                      placeholder="-"
                      value={row.creditNote ?? ""}
                      onChange={(e) =>
                        updateRow({ creditNote: e.target.value })
                      }
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center mt-4 gap-4">
        <div className="flex gap-2 w-full sm:w-auto">
          <Button
            onClick={handleAddRow}
            variant="dark"
            className="w-full sm:w-auto gap-1.5 font-bold !rounded-xl text-xs px-4 py-2"
          >
            <FaPlus className="w-3 h-3" /> เพิ่มรายการ
          </Button>
          <Button
            onClick={handleRemoveRow}
            disabled={!selectedRowId}
            variant="outline"
            className="w-full sm:w-auto gap-1.5 font-bold !rounded-xl text-xs px-4 py-2 text-gray-700 hover:bg-gray-50 border-gray-300"
          >
            <FaTrash className="w-3 h-3 text-red-500" /> ลบรายการ
          </Button>
        </div>
        <Button
          onClick={handleViewDetails}
          disabled={!selectedRowId}
          variant="outline"
          className="w-full sm:w-auto gap-1.5 font-bold !rounded-xl text-xs px-4 py-2 text-gray-700 hover:bg-gray-50 border-gray-300"
        >
          <FaEye className="w-3 h-3 text-blue-500" /> แสดงรายละเอียด
        </Button>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-100 bg-slate-50 px-6 py-5">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-4">
          {summaryFields.map((sf) => (
            <div key={sf.label}>
              <p className="text-xs font-bold text-gray-500 mb-1.5">
                {sf.label}
              </p>
              {sf.isInput && sf.type === "date" && (
                <DatePicker
                  value={sf.value}
                  onChange={(val) => setField(sf.field, val)}
                />
              )}
              {sf.isInput && sf.type !== "date" && (
                <input
                  type={sf.type}
                  className={inputCls}
                  value={sf.value}
                  placeholder={sf.label}
                  onChange={(e) =>
                    setField(
                      sf.field,
                      sf.type === "number"
                        ? Number(
                            String(e.target.value).replace(/[^0-9.]/g, ""),
                          ) || 0
                        : e.target.value,
                    )
                  }
                />
              )}
              {!sf.isInput && (
                <div
                  className={`${readOnlyCls} text-right tabular-nums font-bold text-gray-900 bg-white`}
                >
                  {sf.value}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <AssetDetailsModal
        open={!!selectedAsset}
        onClose={() => setSelectedAsset(null)}
        data={selectedAsset}
      />
    </div>
  );
};
