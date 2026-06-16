    const handleChange = (key: keyof MonthlyIncomeForm, value: string | number) => {
        setForm((prev) => ({
            ...prev,
            [key]: typeof value === 'string' && key !== 'month' && key !== 'year' && key !== 'branch' && key !== 'contractNo' && key !== 'chassisNo' && key !== 'customerName' ? Number(value) : value,
        }));
    };

    const handleSave = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleReset = () => {
        setForm({ ...defaultForm });
    };

    const handleInquiry = () => {
        setInquiryOpen(true);
    };


  return { form, setForm, branchPickerOpen, setBranchPickerOpen, contractPickerOpen, setContractPickerOpen, inquiryOpen, setInquiryOpen, inquirySearchField, setInquirySearchField, inquirySearchTerm, setInquirySearchTerm, printModalOpen, setPrintModalOpen, filteredInquiryData, handleSelectContract, handleSave, handleReset, handleInquiry, handleChange };
};