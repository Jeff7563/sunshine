import React, { useState, useEffect } from 'react';
import { TbDeviceFloppy, TbX, TbFileInvoice, TbUser, TbBox, TbCalculator } from 'react-icons/tb';
import { Button, InputField as Input, SelectField as Select, DatePicker as InputDate, FormSection } from '@/components/forms';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';
import { QuotationItem } from '../mocks/quotation.mock';

interface QuotationFormProps {
  item?: QuotationItem;
  onClose: () => void;
  onSave: (data: any) => void;
}

export const QuotationForm: React.FC<QuotationFormProps> = ({ item, onClose, onSave }) => {
  const [isCustomerLookupOpen, setIsCustomerLookupOpen] = useState(false);
  const [formData, setFormData] = useState<Partial<QuotationItem>>({
    quotation_code: 'QT-AUTO-GEN',
    quotation_date: new Date().toISOString().split('T')[0],
    branch_name: 'สาขาสำนักงานใหญ่',
    salesperson_name: '',
    
    customer_code: '',
    customer_name: '',
    customer_address: '',
    tax_id: '',

    product_type: 'vehicle',
    brand: '',
    model: '',
    type: '',
    color: '',
    size: '',
    condition: 'ใหม่',
    
    quantity: 1,
    unit_price: 0,
    total_price: 0,
    goods_value: 0,
    vat_amount: 0,
    grand_total: 0,
    
    status: 'draft',
    ...item
  });

  // Basic auto calculation
  useEffect(() => {
    const qty = formData.quantity || 0;
    const price = formData.unit_price || 0;
    const total = qty * price;
    
    const goodsValue = total / 1.07;
    const vat = total - goodsValue;
    
    setFormData(prev => ({
      ...prev,
      total_price: total,
      goods_value: Number(goodsValue.toFixed(2)),
      vat_amount: Number(vat.toFixed(2)),
      grand_total: total
    }));
  }, [formData.quantity, formData.unit_price]);

  const handleChange = (field: keyof QuotationItem, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLookupCustomer = () => {
    setFormData(prev => ({
      ...prev,
      customer_code: 'CUS-9999',
      customer_name: 'น.ส. ใจดี มีตังค์',
      customer_address: '999 ถ.สุขุมวิท กรุงเทพฯ',
      tax_id: '1234567890123'
    }));
  };

  return (
    <div className="flex flex-col h-full bg-white animate-in slide-in-from-bottom-4 duration-500">
      <StickyFormHeader
        title={item ? 'แก้ไขใบเสนอราคา' : 'สร้างใบเสนอราคาใหม่'}
        icon={TbFileInvoice}
        onBack={onClose}
        onSave={() => onSave(formData)}
        docNo={item ? item.quotation_code : 'QT-AUTO-GEN'}
        docLabel="เลขที่ใบเสนอราคา"
      />

      {/* Body */}
      <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-8 relative">
        
        {/* Document Section */}
        <FormSection title="ข้อมูลเอกสาร" cols={4}>
          <Input 
            label="เลขที่ใบเสนอราคา" 
            value={formData.quotation_code} 
            disabled 
            placeholder="Auto Generate" 
          />
          <InputDate 
            label="วันที่ใบเสนอราคา" 
            value={formData.quotation_date || ''} 
            onChange={(val) => handleChange('quotation_date', val)} 
          />
          <Input 
            label="สาขาที่ออก" 
            value={formData.branch_name} 
            onChange={(e) => handleChange('branch_name', e.target.value)} 
          />
          <Input 
            label="ผู้ออกใบเสนอราคา" 
            value={formData.salesperson_name} 
            onChange={(e) => handleChange('salesperson_name', e.target.value)} 
          />
        </FormSection>

        {/* Customer Section */}
        <FormSection title="ข้อมูลลูกค้า" cols={4}>
          <LookupField 
            label="รหัสลูกค้า" 
            value={formData.customer_code} 
            onClick={() => setIsCustomerLookupOpen(true)}
          />
          <Input 
            label="ชื่อ-นามสกุล" 
            value={formData.customer_name} 
            onChange={(e) => handleChange('customer_name', e.target.value)} 
          />
          <div className="md:col-span-2">
            <Input 
              label="ที่อยู่" 
              value={formData.customer_address} 
              onChange={(e) => handleChange('customer_address', e.target.value)} 
            />
          </div>
          <Input 
            label="เลขประจำตัวผู้เสียภาษี" 
            value={formData.tax_id} 
            onChange={(e) => handleChange('tax_id', e.target.value)} 
          />
        </FormSection>

        {/* Product Section */}
        <FormSection title="ข้อมูลสินค้า" cols={4}>
          <Select 
            label="ประเภทสินค้า" 
            value={formData.product_type} 
            onChange={(e) => handleChange('product_type', e.target.value)}
            options={[
              { value: 'vehicle', label: 'รถจักรยานยนต์' },
              { value: 'part', label: 'อะไหล่ / อุปกรณ์ตกแต่ง' }
            ]}
          />
          <Input 
            label="ยี่ห้อ" 
            value={formData.brand} 
            onChange={(e) => handleChange('brand', e.target.value)} 
          />
          <Input 
            label="รุ่น" 
            value={formData.model} 
            onChange={(e) => handleChange('model', e.target.value)} 
          />
          <Input 
            label="แบบ" 
            value={formData.type} 
            onChange={(e) => handleChange('type', e.target.value)} 
          />
          <Input 
            label="สี" 
            value={formData.color} 
            onChange={(e) => handleChange('color', e.target.value)} 
          />
          <Input 
            label="ขนาด" 
            value={formData.size} 
            onChange={(e) => handleChange('size', e.target.value)} 
          />
          <Select 
            label="สภาพสินค้า" 
            value={formData.condition} 
            onChange={(e) => handleChange('condition', e.target.value)}
            options={[
              { value: 'ใหม่', label: 'ใหม่' },
              { value: 'มือสอง', label: 'มือสอง' }
            ]}
          />
        </FormSection>

        {/* Pricing Section */}
        <FormSection title="การคำนวณราคา" cols={3}>
          <Input 
            label="จำนวน" 
            value={formData.quantity} 
            onChange={(e) => handleChange('quantity', Number(e.target.value))} 
          />
          <Input 
            label="ราคาต่อหน่วย" 
            value={formData.unit_price} 
            onChange={(e) => handleChange('unit_price', Number(e.target.value))} 
          />
          <Input 
            label="รวมราคา" 
            value={formData.total_price} 
            disabled
            className="bg-gray-50 font-bold"
          />
          <Input 
            label="มูลค่าสินค้า (ก่อน VAT)" 
            value={formData.goods_value} 
            disabled
            className="bg-gray-50"
          />
          <Input 
            label="มูลค่าภาษี (7%)" 
            value={formData.vat_amount} 
            disabled
            className="bg-gray-50"
          />
          <Input 
            label="ราคาสินค้า (สุทธิ)" 
            value={formData.grand_total} 
            disabled
            className="bg-blue-50/50 text-blue-700 font-bold text-lg border-blue-200"
          />
        </FormSection>

      </div>

      <LookupModal
        open={isCustomerLookupOpen}
        title="ค้นหาลูกค้า"
        columns={[
          { key: 'customer_code', label: 'รหัสลูกค้า', width: '20%' },
          { key: 'full_name', label: 'ชื่อ-นามสกุล', width: '40%' },
          { key: 'phone', label: 'เบอร์โทร', width: '40%' },
        ]}
        data={[
          { id: 1, customer_code: 'CUS-9999', full_name: 'น.ส. ใจดี มีตังค์', phone: '0812345678' }
        ]}
        onSelect={(row) => {
          setFormData(prev => ({
            ...prev,
            customer_code: row.customer_code,
            customer_name: row.full_name,
            customer_address: '999 ถ.สุขุมวิท กรุงเทพฯ',
            tax_id: '1234567890123'
          }));
        }}
        onClose={() => setIsCustomerLookupOpen(false)}
      />
    </div>
  );
};
