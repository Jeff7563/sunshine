import { useRef } from 'react';
import { SectionTitle } from '@/components';

import { TbPaperclip } from 'react-icons/tb';
import { Button } from '@/components';
import { FaPlus, FaTrash, FaUpload } from 'react-icons/fa6';
import { InputField } from '@/components/forms';
import { DashboardMainTable } from '@/components/data-display';

export const AttachmentsTab = ({ formState, readOnly }: any) => {
  const { formData, setField } = formState;

  const attachments = formData.attachmentsList || [];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingUploadId = useRef<number | null>(null);

  const triggerUpload = (id: number) => {
    pendingUploadId.current = id;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || pendingUploadId.current === null) return;
    const url = URL.createObjectURL(file);
    updateAttachment(pendingUploadId.current, 'fileUrl', url);
    updateAttachment(pendingUploadId.current, 'fileName', file.name);
    updateAttachment(pendingUploadId.current, 'status', 'complete');
    pendingUploadId.current = null;
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const addAttachment = () => {
    setField('attachmentsList', [...attachments, { id: Date.now(), type: '', status: 'incomplete', note: '', fileUrl: '' }]);
  };

  const removeAttachment = (id: number) => {
    setField('attachmentsList', attachments.filter((a: any) => a.id !== id));
  };

  const updateAttachment = (id: number, field: string, value: any) => {
    setField('attachmentsList', attachments.map((a: any) => a.id === id ? { ...a, [field]: value } : a));
  };

  const columns: any[] = [
    { key: 'seq', header: 'ลำดับ', width: '60px', align: 'center', render: (_: any, index: number) => <span className="font-medium text-gray-500">{index + 1}</span> },
    { 
      key: 'type', header: 'ประเภทเอกสาร', 
      render: (doc: any) => (
        <select className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 bg-white h-[36px]" value={doc.type || ''} onChange={(e) => updateAttachment(doc.id, 'type', e.target.value)} disabled={readOnly}>
          <option value="">เลือกประเภท...</option>
          <option value="id_card">รูปบัตรประชาชน (ซื้อ/ค้ำ)</option>
          <option value="id_card_copy">สำเนาบัตร (ซื้อ/ค้ำ)</option>
          <option value="house_reg">สำเนาทะเบียนบ้าน</option>
          <option value="contract">หน้าสัญญาขายเชื่อ</option>
          <option value="app_form">ใบคำขอ (มีลายเซ็น)</option>
          <option value="warning">หนังสือเตือนค้ำ</option>
          <option value="trade_in">รถเทิร์น สำเนาเล่ม</option>
          <option value="farmer">สมุดเกษตรกร</option>
          <option value="other">อื่นๆ</option>
        </select>
      )
    },
    { 
      key: 'status', header: 'สถานะ', width: '150px',
      render: (doc: any) => (
        <select className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none h-[36px] ${doc.status === 'complete' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-amber-50 border-amber-200 text-amber-700'}`} value={doc.status || 'incomplete'} onChange={(e) => updateAttachment(doc.id, 'status', e.target.value)} disabled={readOnly}>
          <option value="complete">สมบูรณ์</option>
          <option value="incomplete">ไม่สมบูรณ์</option>
        </select>
      )
    },
    { 
      key: 'note', header: 'หมายเหตุ',
      render: (doc: any) => (
        <InputField hideLabel value={doc.note} onChange={(e) => updateAttachment(doc.id, 'note', e.target.value)} placeholder="ระบุหมายเหตุ" className="!h-[36px]" disabled={readOnly} />
      )
    },
    { 
      key: 'file', header: 'ไฟล์แนบ', width: '120px', align: 'center',
      render: (doc: any) => (
        <button
          type="button"
          onClick={() => !readOnly && doc.type && triggerUpload(doc.id)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 w-full justify-center ${doc.fileUrl ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'} transition-colors disabled:opacity-50`}
          disabled={readOnly || !doc.type}
          title={!doc.type ? 'เลือกประเภทเอกสารก่อน' : undefined}
        >
          <FaUpload size={14} />
          {doc.fileUrl ? 'อัพโหลดแล้ว' : 'อัพโหลด'}
        </button>
      )
    },
    ...(readOnly ? [] : [{ 
      key: 'actions', header: '', width: '60px', align: 'center',
      render: (doc: any) => (
        <button onClick={() => removeAttachment(doc.id)} className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
          <FaTrash />
        </button>
      )
    }]) as any[]
  ];

  return (
    <div className={`space-y-4 animate-in slide-in-from-bottom-4 duration-500 ${readOnly ? 'opacity-90' : ''}`}>
      <input ref={fileInputRef} type="file" className="hidden" accept="image/*,.pdf,.doc,.docx" onChange={handleFileChange} />
      <DashboardMainTable
        title="รายการเอกสารประกอบการพิจารณา"
        subtitle={`${attachments.length} รายการ`}
        icon={TbPaperclip}
        headerActions={
          !readOnly && (
            <Button variant="primary" size="sm" icon={FaPlus} onClick={addAttachment}>
              เพิ่มเอกสาร
            </Button>
          )
        }
        columns={columns as any}
        data={attachments}
        emptyMessage="ไม่มีเอกสารแนบ"
        isWhiteHeader={true}
      />
    </div>
  );
};
