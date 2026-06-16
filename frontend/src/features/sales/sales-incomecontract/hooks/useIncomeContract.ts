    const [isTransactionActive, setIsTransactionActive] = useState(false);

    const handleChange = (key: keyof MonthlyIncomeForm, value: string | number) => {
        setForm((prev) => ({
            ...prev,
            [key]: typeof value === 'string' && key !== 'month' && key !== 'year' && key !== 'branch' && key !== 'contractNo' && key !== 'chassisNo' && key !== 'customerName' ? Number(value) : value,
        }));
    };

    const handleSave = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        handleReset();
    };

    const handleReset = () => {
        setForm({ ...defaultForm });
        setIsTransactionActive(false);
    };
    
    const handleNew = () => {
        if (isTransactionActive || form.contractNo) {
            import('@/utils/sweetalert').then(({ Alert }) => {
                Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
                  .then((r) => {
                    if (r.isConfirmed) {
                      handleReset();
                    }
                  });
            });
            return;
        }
        handleReset();
        setIsTransactionActive(true);
    };

    const handleInquiry = () => {
        setInquiryOpen(true);
    };

  return { form, setForm, branchPickerOpen, setBranchPickerOpen, contractPickerOpen, setContractPickerOpen, inquiryOpen, setInquiryOpen, inquirySearchField, setInquirySearchField, inquirySearchTerm, setInquirySearchTerm, printModalOpen, setPrintModalOpen, filteredInquiryData, handleSelectContract, handleSave, handleReset, handleInquiry, handleChange, handleNew, isTransactionActive, setIsTransactionActive };
};