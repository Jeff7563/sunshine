  // 3. Columns Setup
  const columns = [
    {
      header: 'ประเภท',
      key: 'docType',
      render: (item: UnifiedBooking) => {
        const config = {
          BOOKING: { label: 'ใบจอง', color: 'bg-blue-100 text-blue-800' },
          DEPOSIT: { label: 'ใบเสร็จรับเงิน', color: 'bg-green-100 text-green-800' },
          REFUND_REQ: { label: 'ขอคืนเงิน', color: 'bg-amber-100 text-amber-800' },
          REFUND_APP: { label: 'อนุมัติคืนเงิน', color: 'bg-purple-100 text-purple-800' }
        }[item.docType];
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        );
      }
    },
    { header: 'เลขที่เอกสาร', key: 'docNo', render: (item: UnifiedBooking) => <span className="font-semibold text-primary-600">{item.docNo}</span> },
    { header: 'วันที่', key: 'docDate', render: (item: UnifiedBooking) => item.docDate },
    { header: 'ชื่อลูกค้า', key: 'customerName', render: (item: UnifiedBooking) => item.customerName },
    { 
      header: 'ยอดเงิน/มูลค่า', 
      key: 'amount',
      align: 'right' as any,
      render: (item: UnifiedBooking) => `${item.amount.toLocaleString()} ฿`,
    },
    { header: 'ผู้ทำรายการ', key: 'salesperson', render: (item: UnifiedBooking) => item.salesperson }
  ];

  const handleRowClick = (item: UnifiedBooking) => {
    if (item.docType === 'BOOKING') {
      navigate('/sales/booking', { state: { editItem: item.originalData } });
    }
  };

  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const mapToThaiDocType = (docType: string) => {
    if (docType === 'BOOKING') return 'บันทึกการจอง';
    if (docType === 'DEPOSIT') return 'บันทึกรับเงินมัดจำ';
    if (docType === 'REFUND_REQ') return 'บันทึกคืนเงินมัดจำ';
    if (docType === 'REFUND_APP') return 'อนุมัติคืนเงินมัดจำ';
    return 'ทั้งหมด';
  };

  const mapToEngDocType = (docType: string) => {
    if (docType === 'บันทึกการจอง') return 'BOOKING';
    if (docType === 'บันทึกรับเงินมัดจำ') return 'DEPOSIT';
    if (docType === 'บันทึกคืนเงินมัดจำ') return 'REFUND_REQ';
    if (docType === 'อนุมัติคืนเงินมัดจำ') return 'REFUND_APP';
    return 'ALL';
  };

  const filters: import('@/features/sales/sales-dashboard/types').SalesDashboardFilters = {
    searchTerm: searchTerm,
    dateFrom: dateRange.start,
    dateTo: dateRange.end,
    branch: 'all',
    documentType: mapToThaiDocType(docTypeFilter),
    vehicleType: 'all',
    vehicleCondition: 'all',
    source: 'all',
    status: 'all',
    openForSale: 'all'
  };

  const handleFilterChange = (changes: any) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.documentType !== undefined) setDocTypeFilter(mapToEngDocType(changes.documentType));
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateRange(prev => ({
        ...prev,
        start: changes.dateFrom !== undefined ? changes.dateFrom : prev.start,
        end: changes.dateTo !== undefined ? changes.dateTo : prev.end,
      }));
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setDocTypeFilter('ALL');
    setDateRange({ start: '', end: '' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex items-center justify-between bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary-50 rounded-xl">
              <TbReceipt className="w-7 h-7 text-primary-600" />
            </div>
            <PageTitle>ประวัติการจองและเงินมัดจำ</PageTitle>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            ดูและตรวจสอบเอกสารในหมวดการจองทั้งหมด (จองรถ, รับมัดจำ, คืนมัดจำ)
          </BodyText>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
          >
            <TbRefresh className="h-4 w-4" />
            รีเฟรชข้อมูล
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div onClick={() => setDocTypeFilter('BOOKING')} className="cursor-pointer transition-all hover:opacity-80">
          <MetricCard
            title="ใบจองทั้งหมด"
            value={unifiedData.filter(d => d.docType === 'BOOKING').length + ' รายการ'}
            icon={<TbReceipt size={20} />}
            trend="Booking records"
            trendUp={true}
          />
        </div>
        <div onClick={() => setDocTypeFilter('DEPOSIT')} className="cursor-pointer transition-all hover:opacity-80">
          <MetricCard
            title="รับเงินมัดจำแล้ว"
            value={unifiedData.filter(d => d.docType === 'DEPOSIT').length + ' รายการ'}
            icon={<TbWallet size={20} />}
            trend="Deposit receipts"
            trendUp={true}
          />
        </div>
        <div onClick={() => setDocTypeFilter('REFUND_REQ')} className="cursor-pointer transition-all hover:opacity-80">
          <MetricCard
            title="คำขอคืนเงิน"
            value={unifiedData.filter(d => d.docType === 'REFUND_REQ').length + ' รายการ'}
            icon={<TbCurrencyBaht size={20} />}
            trend="Refund requests"
            trendUp={true}
          />
        </div>
        <div onClick={() => setDocTypeFilter('REFUND_APP')} className="cursor-pointer transition-all hover:opacity-80">
          <MetricCard
            title="อนุมัติคืนเงินแล้ว"
            value={unifiedData.filter(d => d.docType === 'REFUND_APP').length + ' รายการ'}
            icon={<TbFileCheck size={20} />}
            trend="Refund approved"
            trendUp={true}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="mb-6">
          <FilterPanel
            filters={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            hideSource={true}
            hideOpenForSale={true}
            customDocumentOptions={[
              'ทั้งหมด',
              'บันทึกการจอง',
              'บันทึกรับเงินมัดจำ',
              'บันทึกคืนเงินมัดจำ',
              'อนุมัติคืนเงินมัดจำ'
            ]}
          />
        </div>

        <DashboardMainTable
          title="รายการประวัติการจอง"
          subtitle={`Total: ${filteredData.length} Records`}
          icon={TbReceipt}
          isWhiteHeader={true}
          columns={columns}
          data={paginatedData}
          onRowClick={handleRowClick}
          pagination={{ currentPage, totalItems: filteredData.length, pageSize, onPageChange: setCurrentPage, onPageSizeChange: s => { setPageSize(s); setCurrentPage(1); } }}
        />
      </div>
    </div>