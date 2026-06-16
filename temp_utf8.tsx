  // 3. Columns Setup
  const columns = [
    {
      header: 'เธเธฃเธฐเน€เธ เธ—',
      accessorKey: 'docType',
      cell: (item: UnifiedBooking) => {
        const config = {
          BOOKING: { label: 'เนเธเธเธญเธ', color: 'bg-blue-100 text-blue-800' },
          DEPOSIT: { label: 'เนเธเน€เธชเธฃเนเธเธฃเธฑเธเน€เธเธดเธ', color: 'bg-green-100 text-green-800' },
          REFUND_REQ: { label: 'เธเธญเธเธทเธเน€เธเธดเธ', color: 'bg-amber-100 text-amber-800' },
          REFUND_APP: { label: 'เธญเธเธธเธกเธฑเธ•เธดเธเธทเธเน€เธเธดเธ', color: 'bg-purple-100 text-purple-800' }
        }[item.docType];
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
            {config.label}
          </span>
        );
      }
    },
    { header: 'เน€เธฅเธเธ—เธตเนเน€เธญเธเธชเธฒเธฃ', accessorKey: 'docNo', className: 'font-semibold text-primary-600' },
    { header: 'เธงเธฑเธเธ—เธตเน', accessorKey: 'docDate' },
    { header: 'เธเธทเนเธญเธฅเธนเธเธเนเธฒ', accessorKey: 'customerName' },
    { 
      header: 'เธขเธญเธ”เน€เธเธดเธ/เธกเธนเธฅเธเนเธฒ', 
      accessorKey: 'amount',
      cell: (item: UnifiedBooking) => `${item.amount.toLocaleString()} เธฟ`,
      className: 'text-right'
    },
    { header: 'เธเธนเนเธ—เธณเธฃเธฒเธขเธเธฒเธฃ', accessorKey: 'salesperson' }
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
            <PageTitle>เธเธฃเธฐเธงเธฑเธ•เธดเธเธฒเธฃเธเธญเธเนเธฅเธฐเน€เธเธดเธเธกเธฑเธ”เธเธณ</PageTitle>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            เธ”เธนเนเธฅเธฐเธ•เธฃเธงเธเธชเธญเธเน€เธญเธเธชเธฒเธฃเนเธเธซเธกเธงเธ”เธเธฒเธฃเธเธญเธเธ—เธฑเนเธเธซเธกเธ” (เธเธญเธเธฃเธ–, เธฃเธฑเธเธกเธฑเธ”เธเธณ, เธเธทเธเธกเธฑเธ”เธเธณ)
          </BodyText>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
          >
            <TbRefresh className="h-4 w-4" />
            เธฃเธตเน€เธเธฃเธเธเนเธญเธกเธนเธฅ
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard
          title="เนเธเธเธญเธเธ—เธฑเนเธเธซเธกเธ”"
          value={unifiedData.filter(d => d.docType === 'BOOKING').length}
          icon={<TbReceipt />}
          trend={{ value: 10, isPositive: true }}
          color="blue"
          onClick={() => setDocTypeFilter('BOOKING')}
        />
        <MetricCard
          title="เธฃเธฑเธเน€เธเธดเธเธกเธฑเธ”เธเธณเนเธฅเนเธง"
          value={unifiedData.filter(d => d.docType === 'DEPOSIT').length}
          icon={<TbWallet />}
          trend={{ value: 5, isPositive: true }}
          color="green"
          onClick={() => setDocTypeFilter('DEPOSIT')}
        />
        <MetricCard
          title="เธเธณเธเธญเธเธทเธเน€เธเธดเธ"
          value={unifiedData.filter(d => d.docType === 'REFUND_REQ').length}
          icon={<TbCurrencyBaht />}
          trend={{ value: 0, isPositive: true }}
          color="amber"
          onClick={() => setDocTypeFilter('REFUND_REQ')}
        />
        <MetricCard
          title="เธญเธเธธเธกเธฑเธ•เธดเธเธทเธเน€เธเธดเธเนเธฅเนเธง"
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
                label: 'เธเธฃเธฐเน€เธ เธ—เน€เธญเธเธชเธฒเธฃ',
                value: docTypeFilter,
                options: [
                  { value: 'ALL', label: 'เธ—เธฑเนเธเธซเธกเธ”' },
                  { value: 'BOOKING', label: 'เธเธฑเธเธ—เธถเธเธเธฒเธฃเธเธญเธ' },
                  { value: 'DEPOSIT', label: 'เธเธฑเธเธ—เธถเธเธฃเธฑเธเน€เธเธดเธเธกเธฑเธ”เธเธณ' },
                  { value: 'REFUND_REQ', label: 'เธเธฑเธเธ—เธถเธเธเธทเธเน€เธเธดเธเธกเธฑเธ”เธเธณ' },
                  { value: 'REFUND_APP', label: 'เธญเธเธธเธกเธฑเธ•เธดเธเธทเธเน€เธเธดเธเธกเธฑเธ”เธเธณ' }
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
          emptyMessage="เนเธกเนเธเธเธเธฃเธฐเธงเธฑเธ•เธดเธเธฒเธฃเธ—เธณเธฃเธฒเธขเธเธฒเธฃ"
        />
      </div>
    </div>
