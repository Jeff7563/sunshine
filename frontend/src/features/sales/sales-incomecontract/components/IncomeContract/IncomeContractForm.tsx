export const IncomeContractForm = ({
    form, setForm, 
    branchPickerOpen, setBranchPickerOpen, 
    contractPickerOpen, setContractPickerOpen, 
    inquiryOpen, setInquiryOpen, 
    inquirySearchField, setInquirySearchField, 
    inquirySearchTerm, setInquirySearchTerm, 
    printModalOpen, setPrintModalOpen,
    filteredInquiryData, 
    handleSelectContract, handleSave, handleReset, handleInquiry, handleChange
}: any) => {

    const [activeTab, setActiveTab] = useState<'cost' | 'revenue'>('cost');

    const totalRevenue = Object.entries(form)
        .filter(([k]) => k.startsWith('revenue'))
        .reduce((sum, [_, v]) => sum + (parseFloat(v as string) || 0), 0);

    const totalCost = Object.entries(form)
        .filter(([k]) => k.startsWith('cost'))
        .reduce((sum, [_, v]) => sum + (parseFloat(v as string) || 0), 0);

    const formatCurrency = (val: number) => val.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
        <div className="animate-in slide-in-from-bottom-4 duration-500 h-full bg-white print:bg-white print:pb-0">
            <div className="flex flex-col h-full bg-white">
                <div className="print:hidden">
                    <StickyFormHeader
                        title="บันทึกสรุปรายได้ประจำเดือนรายสัญญา"
                        icon={TbReceipt}
                        onBack={() => window.history.back()}
                        onSave={handleSave}
                        onNew={handleReset}
                        onInquiry={handleInquiry}
                        recorderName={'-'}
                        recordDate={form.month && form.year ? `${form.month}/${form.year}` : undefined}
                        docNo={form.contractNo || '--'}
                        docLabel="Contract No."
                        saveLabel="บันทึก"
                    />
                </div>

                <div className="print:hidden">
                    <LineTabs
                        tabs={[
                            { id: 'cost', label: 'ข้อมูลต้นทุน', icon: TbReportMoney },
                            { id: 'revenue', label: 'ข้อมูลรายได้', icon: TbCoins }
                        ]}
                        activeTab={activeTab}
                        onChange={(id) => setActiveTab(id as any)}
                    />
                </div>

                <div className="flex-1 min-h-0 bg-gray-50/30 p-8 space-y-6 overflow-y-auto print:p-0 print:bg-white print:space-y-0">
                    {/* Always visible top card for search / general info */}
                    <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm print:hidden">
                        <h3 className="text-base font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <span className="w-1.5 h-6 bg-primary-500 rounded-full" />
                            ข้อมูลการค้นหา / ข้อมูลทั่วไป
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <Field label="รหัสสาขา" required>
                                <LookupField
                                    value={form.branch}
                                    placeholder="รหัสสาขา"
                                    onClick={() => setBranchPickerOpen(true)}
                                />
                            </Field>
                            <Field label="ประจำเดือน / ปี" required>
                                <MonthYearPicker
                                    month={form.month}
                                    year={form.year}
                                    onChangeMonth={(m) => handleChange('month', m)}
                                    onChangeYear={(y) => handleChange('year', y)}
                                />
                            </Field>
                            <Field label="เลขที่สัญญา" required>
                                <LookupField
                                    value={form.contractNo}
                                    placeholder="เลขที่สัญญา"
                                    onClick={() => setContractPickerOpen(true)}
                                />
                            </Field>
                            <Field label="เลขตัวถัง">
                                <InputField
                                    value={form.chassisNo}
                                    onChange={(e: any) => handleChange('chassisNo', e.target.value)}
                                    placeholder="เลขตัวถัง"
                                />
                            </Field>
                        </div>
                    </div>

                    {/* Active Tab Card */}
                    <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm print:border-none print:shadow-none print:p-0">
                        {activeTab === 'cost' && (