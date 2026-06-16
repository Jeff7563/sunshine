  const handleNew = (onConfirm?: () => void) => {
    const startNew = () => {
      resetForm();
      setIsTransactionActive(true);
      if (onConfirm) onConfirm();
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) {
          resetForm();
          setIsTransactionActive(false);
        }
      });
      return;
    }

    startNew();
  };