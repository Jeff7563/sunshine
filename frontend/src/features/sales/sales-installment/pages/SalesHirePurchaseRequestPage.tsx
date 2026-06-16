export default function SalesHirePurchaseRequestPage() {
  const navigate = useNavigate();
  const formState = useCreditRequestForm();

  const roundOptions = [
    { value: 'none', label: 'ไม่ปัด' },
    { value: '1', label: 'ปัด 1 บาท' },
    { value: '5', label: 'ปัด 5 บาท' },
    { value: '10', label: 'ปัด 10 บาท' },
  ];

  const mocks = {
    PRODUCT_TYPE_OPTIONS, BRAND_OPTIONS, MODEL_OPTIONS,
    VARIANT_OPTIONS, COLOR_OPTIONS, SIZE_OPTIONS, CUSTOMER_CAR_USAGE,
    roundOptions, thCls, TableRow
  };

  return (
    <CreditRequestForm 
      formState={formState} 
      mocks={mocks} 
      setViewMode={() => navigate('/sales/installment/dashboard')} 
      title="บันทึกใบคำขอเช่าซื้อ" 
      isHirePurchase={true} 
    />
  );
}