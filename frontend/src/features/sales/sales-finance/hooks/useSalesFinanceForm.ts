	const setField = (field: keyof SalesFinanceFormData, value: any) => {
		setFormData(prev => ({ ...prev, [field]: value }));
	};

	return {
		formData, setFormData, setField,
		items, setItems,
		viewMode, setViewMode,
		activeTab, setActiveTab,
		editingId, setEditingId,
		searchTerm, setSearchTerm,
		newAcc, setNewAcc,
		modalStates, setModalOpen
	};
};