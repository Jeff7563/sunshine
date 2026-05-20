import { useState, useMemo, useEffect } from 'react';
import { TbX, TbBuildingBank } from "react-icons/tb";
import { FaBuildingColumns } from 'react-icons/fa6';
import { Alert } from '../../../../../utils/sweetalert';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import SetupPageHeader from '../../../shared/components/SetupPageHeader';
import { filterItems } from '../../../shared/utils/filterUtils';
import type { FinanceCompany, FinanceCompanyFormData, OrganizationType } from '../types';
import DashboardMainTable from '../../../../../components/DashboardMainTable';
import type { ColumnDefinition } from '../../../../../components/DashboardMainTable';
import type { CommissionCalculationMethod } from '../types';
import ActionButtons from '../../../shared/components/ActionButtons';
import AddDataButton from '../../../shared/components/AddDataButton';


const PAGE_SIZE_OPTIONS: number[] = [10, 20, 50, 100];

const FinanceSetup = () => {
  const [items, setItems] = useState<FinanceCompany[]>(UI_FINANCE_COMPANIES_DETAIL as any);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FinanceCompanyFormData>(INITIAL_FINANCE_COMPANY_FORM as any);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = useMemo(
    () =>
      filterItems({
        items,
        searchTerm,
        searchFields: ["financeCode", "financeName", "phone", "taxId"],
      }),
    [items, searchTerm]
  );

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Calculate paginated data
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return filteredItems.slice(startIndex, endIndex);
  }, [filteredItems, currentPage, pageSize]);

  const columns: ColumnDefinition<FinanceCompany>[] = [
    {
      header: "??????????",
      key: "financeCode",
      width: "15%",
    },
    {
      header: "??????????",
      key: "financeName",
      width: "30%",
    },
    {
      header: "????????",
      key: "phone",
      width: "15%",
      render: (item: FinanceCompany) => item.phone || "-",
    },
    {
      header: "???????????????",
      key: "taxId",
      width: "12%",
      render: (item: FinanceCompany) => item.taxId || "-",
    },
    {
      header: "????????????",
      key: "organizationType",
      width: "12%",
      render: (item: FinanceCompany) => {
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.organizationType === "head-office"
            ? "bg-orange-50 text-orange-700"
            : "bg-blue-50 text-blue-700"
          }`}>
          {item.organizationType === "head-office" ? "????????" : "????"}
        </span>
      ),
    },
    {
      header: "??????",
      align: "center",
      width: "10%",
      render: (item: FinanceCompany) => (
        <ActionButtons
          onEdit={() => handleEdit(item)}
          onDelete={() => handleDelete(item.id)}
        />
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!formData.financeCode || !formData.financeName || !formData.phone) {
      await Alert.warning("????????????????", "???????????????????????????????");
      return;
    }

    if (formData.commissionCalculationMethod === "fix-years" && !formData.fixYears) {
      await Alert.warning("????????????????", "????????????????????????");
      return;
    }

    if (editingId) {
      setItems((prev) =>
        prev.map((item) => (item.id === editingId ? { ...item, ...formData } : item))
      );
      setEditingId(null);
    } else {
      const newItem: FinanceCompany = { id: Date.now(), ...formData };
      setItems((prev) => [...prev, newItem]);
    }

    await Alert.success(
      editingId ? "????????????" : "????????????",
      editingId ? "????????????????????????????" : "????????????????????????????",
    );

    resetForm();
  };

  const handleEdit = (item: FinanceCompany) => {
    setEditingId(item.id);
    setFormData({
      financeCode: item.financeCode,
      financeName: item.financeName,
      address1: item.address1,
      address2: item.address2,
      phone: item.phone,
      taxId: item.taxId,
      organizationType: item.organizationType,
      branch: item.branch || "",
      financeCommission: item.financeCommission,
      compulsoryInsuranceCommission: item.compulsoryInsuranceCommission,
      salesStaffCommission: item.salesStaffCommission,
      compulsoryInsuranceSalesStaffCommission: item.compulsoryInsuranceSalesStaffCommission,
      debtorAccountCode: item.debtorAccountCode,
      commissionCalculationMethod: item.commissionCalculationMethod,
      fixYears: item.fixYears,
    });
    setShowForm(true);
    document.getElementById("form-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirmDelete("????????????????????????????????", "???????????");
    if (!result.isConfirmed) return;
    setItems((prev) => prev.filter((item) => item.id !== id));
    await Alert.success("????????", "????????????????????????");
  };

  const resetForm = () => {
    setFormData(INITIAL_FINANCE_COMPANY_FORM as any);
    setEditingId(null);
    setShowForm(false);
  };

  const headerActions = (
    <>
      {!showForm && editingId === null && (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <TbPlus className="w-4 h-4" />
          ???????????
        </button>
      )}
      <div className="w-80">
        <SearchFilter
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="???????????????, ??????????, ????????..."
        />
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <SetupPageHeader title="?????? ???????" subtitle="Setup Finance Companies - ?????????????????? ???????" icon={TbBuildingBank} />

      {(showForm || editingId !== null) && (
        <FormSection
          id="form-section"
          title={editingId ? "?????????????????" : "?????????????????"}
          className="transition-all"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <FormInput
              label="??????????"
              placeholder="???? FIN001, FIN002"
              value={formData.financeCode}
              onChange={(value) => setFormData({ ...formData, financeCode: String(value) })}
              required
            />
            <FormInput
              label="??????????"
              placeholder="??????????????"
              value={formData.financeName}
              onChange={(value) => setFormData({ ...formData, financeName: String(value) })}
              required
            />
            <FormInput
              label="??????? 1"
              placeholder="??????? 1"
              value={formData.address1}
              onChange={(value) => setFormData({ ...formData, address1: String(value) })}
            />
            <FormInput
              label="??????? 2"
              placeholder="??????? 2"
              value={formData.address2}
              onChange={(value) => setFormData({ ...formData, address2: String(value) })}
            />
            <FormInput
              label="????????"
              placeholder="????????"
              value={formData.phone}
              onChange={(value) => setFormData({ ...formData, phone: String(value) })}
              required
            />
            <FormInput
              label="???????????????"
              placeholder="???????????????"
              value={formData.taxId}
              onChange={(value) => setFormData({ ...formData, taxId: String(value) })}
            />

            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">????????????</span>
              <select
                value={formData.organizationType}
                onChange={(e) => setFormData({ ...formData, organizationType: e.target.value as OrganizationType, branch: "" })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                <option value="head-office">????????</option>
                <option value="branch">????</option>
              </select>
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">????</span>
              <FormInput
                label="????"
                placeholder="???????"
                value={formData.branch ?? ""}
                onChange={(value) => setFormData({ ...formData, branch: String(value) })}
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <span className="block text-sm font-medium text-gray-700">?????????</span>
              <select
                value={formData.commissionCalculationMethod}
                onChange={(e) => setFormData({ ...formData, commissionCalculationMethod: e.target.value as CommissionCalculationMethod })}
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20 outline-none transition-all text-sm bg-white"
              >
                <option value="installment-years">??????</option>
                <option value="fix-years">????????</option>
              </select>
            </div>

            {formData.commissionCalculationMethod === "fix-years" && (
              <FormInput
                label="???????"
                placeholder="???????????"
                type="number"
                value={formData.fixYears ?? ""}
                onChange={(value) => setFormData({ ...formData, fixYears: Number(value) })}
              />
            )}
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              onClick={handleSubmit}
              className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
            >
              {editingId ? "??????????????" : "????????????"}
            </button>
            <button
              onClick={resetForm}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
            >
              <TbX className="w-4 h-4" />
              ??????
            </button>
          </div>
        </FormSection>
      )}

      <DashboardMainTable
        title="????????????"
        subtitle={`${filteredItems.length} ??????`}
        icon={FaBuildingColumns}
        columns={columns}
        data={paginatedItems}
        loading={false}
        headerActions={headerActions}
        pagination={{
          currentPage,
          totalItems: filteredItems.length,
          pageSize,
          onPageChange: setCurrentPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setCurrentPage(1);
          },
          pageSizeOptions: PAGE_SIZE_OPTIONS,
        }}
      />
    </div>
  );
};

export default FinanceSetup;
