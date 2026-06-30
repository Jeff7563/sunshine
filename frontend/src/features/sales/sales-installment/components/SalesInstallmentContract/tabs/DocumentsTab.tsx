import { useState } from 'react';
import { TbFile, TbFolder, TbPrinter, TbPlus, TbTrash } from 'react-icons/tb';
import { INST_INLINE_INPUT, INST_TAB_ROOT, INST_SECTION_TITLE } from '../installmentFormStyles';

interface DocumentItem {
  id: number;
  docSetCode: string;
  docCode: string;
  docName: string;
  fileType: string;
}

const thCls = 'py-2 px-2 text-xs font-semibold text-slate-600 border-b border-slate-200 bg-slate-50';

export const DocumentsTab = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const handleAddDocument = () => {
    const newDoc: DocumentItem = {
      id: Date.now(),
      docSetCode: '',
      docCode: '',
      docName: '',
      fileType: 'เอกสาร',
    };
    setDocuments([...documents, newDoc]);
  };

  const handleDeleteSelected = () => {
    setDocuments(documents.filter((doc) => !selectedIds.includes(doc.id)));
    setSelectedIds([]);
  };

  const handleSelectRow = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]));
  };

  const handleUpdateDocument = (id: number, field: keyof DocumentItem, value: string) => {
    setDocuments(documents.map((doc) => (doc.id === id ? { ...doc, [field]: value } : doc)));
  };

  return (
    <div className={INST_TAB_ROOT}>
      <h3 className={INST_SECTION_TITLE}>
        <TbFile className="text-slate-500" size={18} />
        เอกสารทำสัญญา
      </h3>

      <div className="rounded-lg border border-slate-200 overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr>
                <th className={`${thCls} w-8 text-center`} />
                <th className={`${thCls} text-center w-12`}>ลำดับ</th>
                <th className={thCls}>รหัสชุดเอกสาร</th>
                <th className={thCls}>รหัสเอกสาร</th>
                <th className={thCls}>ชื่อเอกสาร</th>
                <th className={`${thCls} text-center w-20`}>เลือกไฟล์</th>
                <th className={`${thCls} text-center w-24`}>ประเภทไฟล์</th>
                <th className={`${thCls} text-center w-16`}>พิมพ์</th>
              </tr>
            </thead>
            <tbody>
              {documents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-400 text-sm">
                    ไม่มีรายการเอกสาร
                  </td>
                </tr>
              ) : (
                documents.map((doc, index) => {
                  const isSelected = selectedIds.includes(doc.id);
                  return (
                    <tr
                      key={doc.id}
                      onClick={() => handleSelectRow(doc.id)}
                      className={`border-b border-slate-100 last:border-0 cursor-pointer transition-colors ${
                        isSelected ? 'bg-primary-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-1.5 px-2 text-center">
                        {isSelected && (
                          <div className="w-0 h-0 border-t-4 border-t-transparent border-l-[6px] border-l-primary-500 border-b-4 border-b-transparent mx-auto" />
                        )}
                      </td>
                      <td className="py-1.5 px-2 text-center text-xs text-slate-600 font-medium">{index + 1}</td>
                      <td className="py-1 px-2">
                        <input
                          type="text"
                          value={doc.docSetCode}
                          onChange={(e) => handleUpdateDocument(doc.id, 'docSetCode', e.target.value)}
                          className={INST_INLINE_INPUT}
                        />
                      </td>
                      <td className="py-1 px-2">
                        <input
                          type="text"
                          value={doc.docCode}
                          onChange={(e) => handleUpdateDocument(doc.id, 'docCode', e.target.value)}
                          className={INST_INLINE_INPUT}
                        />
                      </td>
                      <td className="py-1 px-2">
                        <input
                          type="text"
                          value={doc.docName}
                          onChange={(e) => handleUpdateDocument(doc.id, 'docName', e.target.value)}
                          className={INST_INLINE_INPUT}
                        />
                      </td>
                      <td className="py-1.5 px-2">
                        <div className="flex justify-center">
                          <button
                            type="button"
                            className="p-1 text-amber-500 hover:bg-amber-50 rounded transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <TbFolder size={16} />
                          </button>
                        </div>
                      </td>
                      <td className="py-1.5 px-2 text-center">
                        <span className="text-xs text-slate-600">{doc.fileType}</span>
                      </td>
                      <td className="py-1.5 px-2">
                        <div className="flex justify-center">
                          <button
                            type="button"
                            className="p-1 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <TbPrinter size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-slate-50 border-t border-slate-200 px-3 py-2 flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddDocument}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-primary-200 text-primary-600 hover:bg-primary-50 transition-colors"
          >
            <TbPlus size={14} /> เพิ่มรายการ
          </button>
          <button
            type="button"
            onClick={handleDeleteSelected}
            disabled={selectedIds.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
          >
            <TbTrash size={14} /> ลบรายการ
          </button>
        </div>
      </div>
    </div>
  );
};
