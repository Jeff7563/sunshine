	const setField = (field: keyof SalesFinanceFormData, value: any) => {
		setFormData(prev => ({ ...prev, [field]: value }));
	};

	const [isTransactionActive, setIsTransactionActive] = useState(false);

	const handleNew = () => {
		if (isTransactionActive || formData.document_no) {
			import('@/utils/sweetalert').then(({ Alert }) => {
				Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
				  .then((r) => {
					if (r.isConfirmed) {
					  setFormData(emptyForm());
					  setEditingId(null);
					  setIsTransactionActive(false);
					}
				  });
			});
			return;
		}
		setFormData(emptyForm());
		setEditingId(null);
		setIsTransactionActive(true);
	};

	return {
		formData, setFormData, setField,
		items, setItems,
		viewMode, setViewMode,
		activeTab, setActiveTab,
		editingId, setEditingId,
		searchTerm, setSearchTerm,
		newAcc, setNewAcc,
		modalStates, setModalOpen,
		isTransactionActive, setIsTransactionActive,
		handleNew
	};
};