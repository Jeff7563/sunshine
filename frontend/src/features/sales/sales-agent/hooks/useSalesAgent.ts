  const [isTransactionActive, setIsTransactionActive] = useState(false);

  const openNew = () => {
    import('@/utils/sweetalert').then(({ Alert }) => {
      if (isTransactionActive || formData.saleDocumentNo) {
        Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
          .then((r) => {
            if (r.isConfirmed) {
              resetForm();
              setEditingId(null);
              setActiveTab('customer');
              setIsTransactionActive(false);
            }
          });
        return;
      }
      resetForm();
      setEditingId(null);
      setActiveTab('customer');
      setIsTransactionActive(true);
    });
  };

  const openEdit = (id: number) => {
    const item = (items as any[]).find((i: any) => i.id === id);
    if (!item) return;
    setEditingId(id);
    setSelectedOrderId(id);
    setActiveTab('customer');
    setIsFormOpen(true);
    setIsTransactionActive(true);
  };