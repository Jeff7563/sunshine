import React from 'react';
import { Button } from '@/components';
import { TbUpload } from 'react-icons/tb';

export const AttachmentsTab = ({ formState, mocks }: any) => {
  const { formData, setField } = formState;

  const toggleDoc = (docId: string) => {
    const currentDocs = formData.documents || [];
    if (currentDocs.includes(docId)) {
      setField('documents', currentDocs.filter((id: string) => id !== docId));
    } else {
      setField('documents', [...currentDocs, docId]);
    }
  };

  const hasDoc = (docId: string) => (formData.documents || []).includes(docId);

  const docList = [
    { id: 'doc1', label: 'สำเนาบัตรประชาชนผู้ซื้อ', req: true },
    { id: 'doc2', label: 'สำเนาทะเบียนบ้านผู้ซื้อ', req: true },
    { id: 'doc3', label: 'สำเนาบัตรประชาชนผู้ค้ำประกัน', req: false },
    { id: 'doc4', label: 'สำเนาทะเบียนบ้านผู้ค้ำประกัน', req: false },
    { id: 'doc5', label: 'สลิปเงินเดือน / หนังสือรับรองเงินเดือน', req: false },
    { id: 'doc6', label: 'Statement ย้อนหลัง 6 เดือน', req: false },
    { id: 'doc7', label: 'แผนที่บ้าน / ที่ทำงาน', req: false },
    { id: 'doc8', label: 'รูปถ่ายหน้าร้าน / กิจการ', req: false },
    { id: 'doc9', label: 'สำเนาสมุดบัญชีหน้าแรก', req: false },
  ];

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
      
      <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-gray-800 border-b pb-2 mb-4">รายการเอกสารประกอบการพิจารณา</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {docList.map(doc => (
            <div key={doc.id} className={`flex items-center justify-between p-3 rounded-lg border ${hasDoc(doc.id) ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
              <label className="flex items-center gap-3 cursor-pointer flex-1">
                <input 
                  type="checkbox" 
                  className="rounded border-gray-300 text-green-500 focus:ring-green-500 w-5 h-5"
                  checked={hasDoc(doc.id)}
                  onChange={() => toggleDoc(doc.id)}
                />
                <div>
                  <span className={`text-sm font-medium ${hasDoc(doc.id) ? 'text-green-800' : 'text-gray-700'}`}>
                    {doc.label}
                  </span>
                  {doc.req && <span className="ml-2 text-xs text-red-500 font-bold">*จำเป็น</span>}
                </div>
              </label>
              
              {hasDoc(doc.id) ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-600 font-bold flex items-center gap-1">
                    ✓ แนบแล้ว
                  </span>
                  <Button variant="outline" size="sm" onClick={() => alert('Mock: ลบไฟล์')}>
                    ลบ
                  </Button>
                </div>
              ) : (
                <Button variant="outline" size="sm" icon={TbUpload} onClick={() => alert('Mock: อัปโหลดไฟล์')}>
                  อัปโหลด
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
