import React, { useState } from 'react';
import { SectionTitle } from '@/components';
import { Button } from '@/components/forms';
import { TbFile, TbFolder, TbPrinter, TbPlus, TbTrash } from 'react-icons/tb';

interface DocumentItem {
  id: number;
  docSetCode: string;
  docCode: string;
  docName: string;
  fileType: string;
}

export const DocumentsTab = ({ formData }: any) => {
  const [documents, setDocuments] = useState<DocumentItem[]>([
    {
      id: 1,
      docSetCode: '',
      docCode: '3002',
      docName: 'ใบคำขอเช่าซื้อรถจักรยานยนต์',
      fileType: 'เอกสาร'
    }
  ]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  const handleAddDocument = () => {
    const newDoc: DocumentItem = {
      id: Date.now(),
      docSetCode: '',
      docCode: '',
      docName: '',
      fileType: 'เอกสาร'
    };
    setDocuments([...documents, newDoc]);
  };

  const handleDeleteSelected = () => {
    setDocuments(documents.filter(doc => !selectedIds.includes(doc.id)));
    setSelectedIds([]);
  };

  const handleSelectRow = (id: number) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]
    );
  };

  const handleUpdateDocument = (id: number, field: keyof DocumentItem, value: string) => {
    setDocuments(documents.map(doc => 
      doc.id === id ? { ...doc, [field]: value } : doc
    ));
  };

  return (
    <div className="space-y-4 pt-4 border-t border-slate-100 first:border-0 first:pt-0">
      <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
        <TbFile className="text-slate-500" size={20} />
        เอกสารทำสัญญา
      </SectionTitle>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-2.5 px-3 w-10 text-center">
                  {/* Space for selection indicator like the legacy triangle */}
                </th>
                <th className="py-2.5 px-3 text-[11px] font-bold text-slate-600 uppercase tracking-widest text-center border-r border-slate-200">ลำดับ</th>
                <th className="py-2.5 px-3 text-[11px] font-bold text-slate-600 uppercase tracking-widest border-r border-slate-200">รหัสชุดเอกสาร</th>
                <th className="py-2.5 px-3 text-[11px] font-bold text-slate-600 uppercase tracking-widest border-r border-slate-200">รหัสเอกสาร</th>
                <th className="py-2.5 px-3 text-[11px] font-bold text-slate-600 uppercase tracking-widest border-r border-slate-200">ชื่อเอกสาร</th>
                <th className="py-2.5 px-3 text-[11px] font-bold text-slate-600 uppercase tracking-widest text-center border-r border-slate-200">เลือกไฟล์</th>
                <th className="py-2.5 px-3 text-[11px] font-bold text-slate-600 uppercase tracking-widest text-center border-r border-slate-200">ประเภทไฟล์</th>
                <th className="py-2.5 px-3 text-[11px] font-bold text-slate-600 uppercase tracking-widest text-center">พิมพ์</th>
              </tr>
            </thead>
            <tbody>
              {documents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 text-sm">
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
                      <td className="py-2 px-3 text-center border-r border-slate-100">
                        {isSelected && <div className="w-0 h-0 border-t-4 border-t-transparent border-l-6 border-l-primary-500 border-b-4 border-b-transparent mx-auto"></div>}
                      </td>
                      <td className="py-2 px-3 text-center text-xs text-slate-600 font-medium border-r border-slate-100">
                        {index + 1}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-100">
                        <input 
                          type="text" 
                          value={doc.docSetCode} 
                          onChange={(e) => handleUpdateDocument(doc.id, 'docSetCode', e.target.value)}
                          className="w-full bg-transparent text-xs font-medium outline-none text-slate-800"
                        />
                      </td>
                      <td className="py-2 px-3 border-r border-slate-100">
                        <input 
                          type="text" 
                          value={doc.docCode} 
                          onChange={(e) => handleUpdateDocument(doc.id, 'docCode', e.target.value)}
                          className="w-full bg-transparent text-xs font-medium outline-none text-slate-800"
                        />
                      </td>
                      <td className="py-2 px-3 border-r border-slate-100">
                        <input 
                          type="text" 
                          value={doc.docName} 
                          onChange={(e) => handleUpdateDocument(doc.id, 'docName', e.target.value)}
                          className="w-full bg-transparent text-xs font-medium outline-none text-slate-800"
                        />
                      </td>
                      <td className="py-2 px-3 border-r border-slate-100">
                        <div className="flex justify-center">
                          <button 
                            type="button" 
                            className="p-1.5 text-amber-500 hover:bg-amber-50 rounded transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Handle file upload
                            }}
                          >
                            <TbFolder size={18} />
                          </button>
                        </div>
                      </td>
                      <td className="py-2 px-3 border-r border-slate-100 text-center">
                        <span className="text-xs font-medium text-slate-600">{doc.fileType}</span>
                      </td>
                      <td className="py-2 px-3">
                        <div className="flex justify-center">
                          <button 
                            type="button" 
                            className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                            onClick={(e) => {
                              e.stopPropagation();
                              // Handle print
                            }}
                          >
                            <TbPrinter size={16} />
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

        {/* Action Buttons */}
        <div className="bg-slate-50 border-t border-slate-200 p-3 flex items-center gap-3">
          <Button 
            type="button" 
            variant="outline" 
            size="sm"
            icon={TbPlus}
            onClick={handleAddDocument}
            className="text-primary-600 border-primary-200 hover:bg-primary-50"
          >
            เพิ่มรายการ
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            size="sm"
            icon={TbTrash}
            onClick={handleDeleteSelected}
            disabled={selectedIds.length === 0}
            className="text-red-600 border-red-200 hover:bg-red-50 disabled:opacity-50"
          >
            ลบรายการ
          </Button>
        </div>
      </div>
    </div>
  );
};