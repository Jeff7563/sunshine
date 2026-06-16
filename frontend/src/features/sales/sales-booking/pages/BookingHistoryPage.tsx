  // 3. Columns Setup
  const columns = [
    {
      header: 'ประเภท',
      accessorKey: 'docType',
      cell: (item: UnifiedBooking) => {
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
    { header: 'เลขที่เอกสาร', accessorKey: 'docNo', className: 'font-semibold text-primary-600' },
    { header: 'วันที่', accessorKey: 'docDate' },
    { header: 'ชื่อลูกค้า', accessorKey: 'customerName' },
    { 
      header: 'ยอดเงิน/มูลค่า', 
      accessorKey: 'amount',
      cell: (item: UnifiedBooking) => `${item.amount.toLocaleString()} ฿`,
      className: 'text-right'
    },
    { header: 'ผู้ทำรายการ', accessorKey: 'salesperson' }
  ];

  const handleRowClick = (item: UnifiedBooking) => {
    if (item.docType === 'BOOKING') {
      navigate('/sales/booking', { state: { editItem: item.originalData } });
    }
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
        <MetricCard
          title="ใบจองทั้งหมด"
          value={unifiedData.filter(d => d.docType === 'BOOKING').length}
          icon={<TbReceipt />}
          trend={{ value: 10, isPositive: true }}
          color="blue"
          onClick={() => setDocTypeFilter('BOOKING')}
        />
        <MetricCard
          title="รับเงินมัดจำแล้ว"
          value={unifiedData.filter(d => d.docType === 'DEPOSIT').length}
          icon={<TbWallet />}
          trend={{ value: 5, isPositive: true }}
          color="green"
          onClick={() => setDocTypeFilter('DEPOSIT')}
        />
        <MetricCard
          title="คำขอคืนเงิน"
          value={unifiedData.filter(d => d.docType === 'REFUND_REQ').length}
          icon={<TbCurrencyBaht />}
          trend={{ value: 0, isPositive: true }}
          color="amber"
          onClick={() => setDocTypeFilter('REFUND_REQ')}
        />
        <MetricCard
          title="อนุมัติคืนเงินแล้ว"
          value={unifiedData.filter(d => d.docType === 'REFUND_APP').length}
          icon={<TbFileCheck />}
          trend={{ value: 0, isPositive: true }}
          color="purple"
          onClick={() => setDocTypeFilter('REFUND_APP')}
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="mb-6">
          <FilterPanel
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filters={[
              {
                id: 'docType',
                label: 'ประเภทเอกสาร',
                value: docTypeFilter,
                options: [
                  { value: 'ALL', label: 'ทั้งหมด' },
                  { value: 'BOOKING', label: 'บันทึกการจอง' },
                  { value: 'DEPOSIT', label: 'บันทึกรับเงินมัดจำ' },
                  { value: 'REFUND_REQ', label: 'บันทึกคืนเงินมัดจำ' },
                  { value: 'REFUND_APP', label: 'อนุมัติคืนเงินมัดจำ' }
                ],
                onChange: setDocTypeFilter
              }
            ]}
            dateRange={dateRange}
            onDateRangeChange={setDateRange}
          />
        </div>

        <DashboardMainTable
          columns={columns}
          data={filteredData}
          onRowClick={handleRowClick}
          keyExtractor={(item) => item.id}
          emptyMessage="ไม่พบประวัติการทำรายการ"
        />
      </div>
    </div>