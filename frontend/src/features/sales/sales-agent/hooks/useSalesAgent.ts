  const openNew = () => {
    resetForm();
    setEditingId(null);
    setActiveTab('customer');
    setIsFormOpen(true);
  };

  const openEdit = (id: number) => {
    const item = (items as any[]).find((i: any) => i.id === id);
    if (!item) return;
    setEditingId(id);
    setSelectedOrderId(id);
    setActiveTab('customer');
    setIsFormOpen(true);
  };