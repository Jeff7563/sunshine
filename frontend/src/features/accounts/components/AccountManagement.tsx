import { useState, useEffect } from "react";
import { TbPlus, TbPencil, TbTrash, TbUsers, TbToggleLeft, TbToggleRight } from "react-icons/tb";
import { accountsApi } from "../services/accountsApi";
import { ACCOUNT_STATUS, ACCOUNT_STATUS_LABELS, ACCOUNT_STATUS_COLORS } from "../constants";
import type { Account, CreateAccountRequest, UpdateAccountRequest } from "../types";

const AccountManagement = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [formData, setFormData] = useState<CreateAccountRequest>({
    acc_user: "",
    name_user: "",
    acc_password: "",
    acc_tel: "",
    email: "",
    acc_line: "",
    acc_facebook: "",
    nick_name_acc: "",
    acc_address: "",
    acc_address_now: "",
    acc_status: ACCOUNT_STATUS.ACTIVE,
  });

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const data = await accountsApi.getAllAccounts();
      setAccounts(data);
    } catch (error: any) {
      // Silent error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleAdd = () => {
    setEditingAccount(null);
    setFormData({
      acc_user: "",
      name_user: "",
      acc_password: "",
      acc_tel: "",
      email: "",
      acc_line: "",
      acc_facebook: "",
      nick_name_acc: "",
      acc_address: "",
      acc_address_now: "",
      acc_status: ACCOUNT_STATUS.ACTIVE,
    });
    setShowModal(true);
  };

  const handleEdit = (account: Account) => {
    setEditingAccount(account);
    setFormData({
      acc_user: account.acc_user,
      name_user: account.name_user,
      acc_password: "",
      acc_tel: account.acc_tel || "",
      email: account.email || "",
      acc_line: account.acc_line || "",
      acc_facebook: account.acc_facebook || "",
      nick_name_acc: account.nick_name_acc || "",
      acc_address: account.acc_address || "",
      acc_address_now: account.acc_address_now || "",
      acc_status: account.acc_status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingAccount) {
        const updateData: UpdateAccountRequest = {
          name_user: formData.name_user,
          acc_tel: formData.acc_tel,
          email: formData.email,
          acc_line: formData.acc_line,
          acc_facebook: formData.acc_facebook,
          nick_name_acc: formData.nick_name_acc,
          acc_address: formData.acc_address,
          acc_address_now: formData.acc_address_now,
          acc_status: formData.acc_status,
        };
        if (formData.acc_password) {
          updateData.acc_password = formData.acc_password;
        }
        await accountsApi.updateAccount(editingAccount.id, updateData);
      } else {
        await accountsApi.createAccount(formData);
      }
      setShowModal(false);
      loadAccounts();
    } catch (error: any) {
      // Silent error
    }
  };

  const handleDelete = async (account: Account) => {
    if (!window.confirm(`ต้องการลบผู้ใช้ "${account.name_user}" หรือไม่?`)) return;
    try {
      await accountsApi.deleteAccount(account.id);
      loadAccounts();
    } catch (error: any) {
      // Silent error
    }
  };

  const handleToggleStatus = async (account: Account) => {
    const newStatus = account.acc_status === ACCOUNT_STATUS.ACTIVE ? ACCOUNT_STATUS.INACTIVE : ACCOUNT_STATUS.ACTIVE;
    try {
      await accountsApi.toggleAccountStatus(account.id, newStatus);
      loadAccounts();
    } catch (error: any) {
      // Silent error
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="text-gray-500">กำลังโหลด...</div></div>;
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-500 flex items-center justify-center">
            <TbUsers className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Account Management</h1>
            <p className="text-sm text-gray-600">จัดการข้อมูลผู้ใช้</p>
          </div>
        </div>
        <button onClick={handleAdd} className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white hover:bg-orange-600 transition-colors">
          <TbPlus className="w-5 h-5" />เพิ่มผู้ใช้
        </button>
      </div>
      <div className="bg-white border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Username</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">ชื่อ-นามสกุล</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">อีเมล</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">เบอร์โทร</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">สถานะ</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-700">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {accounts.map((account) => (
                <tr key={account.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900 font-medium">{account.acc_user}</td>
                  <td className="px-4 py-3 text-sm text-gray-900">{account.name_user}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{account.email || "-"}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{account.acc_tel || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium ${ACCOUNT_STATUS_COLORS[account.acc_status as keyof typeof ACCOUNT_STATUS_COLORS]}`}>
                      {ACCOUNT_STATUS_LABELS[account.acc_status as keyof typeof ACCOUNT_STATUS_LABELS]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleToggleStatus(account)} className="p-1.5 text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-colors" title={account.acc_status === ACCOUNT_STATUS.ACTIVE ? "ปิดใช้งาน" : "เปิดใช้งาน"}>
                        {account.acc_status === ACCOUNT_STATUS.ACTIVE ? <TbToggleRight className="w-5 h-5" /> : <TbToggleLeft className="w-5 h-5" />}
                      </button>
                      <button onClick={() => handleEdit(account)} className="p-1.5 text-gray-600 hover:text-orange-500 hover:bg-orange-50 transition-colors" title="แก้ไข">
                        <TbPencil className="w-5 h-5" />
                      </button>
                      <button onClick={() => handleDelete(account)} className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors" title="ลบ">
                        <TbTrash className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {accounts.length === 0 && <div className="py-12 text-center text-gray-500">ไม่มีข้อมูลผู้ใช้</div>}
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">
                {editingAccount ? 'แก้ไขข้อมูลผู้ใช้' : 'เพิ่มผู้ใช้ใหม่'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Username <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.acc_user}
                    onChange={(e) => setFormData({ ...formData, acc_user: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                    required
                    disabled={!!editingAccount}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    รหัสผ่าน {!editingAccount && <span className="text-red-500">*</span>}
                    {editingAccount && <span className="text-gray-500 text-xs">(ว่างไว้ถ้าไม่ต้องการเปลี่ยน)</span>}
                  </label>
                  <input
                    type="password"
                    value={formData.acc_password}
                    onChange={(e) => setFormData({ ...formData, acc_password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                    required={!editingAccount}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ชื่อ-นามสกุล <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name_user}
                    onChange={(e) => setFormData({ ...formData, name_user: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทร</label>
                  <input
                    type="text"
                    value={formData.acc_tel}
                    onChange={(e) => setFormData({ ...formData, acc_tel: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Line ID</label>
                  <input
                    type="text"
                    value={formData.acc_line}
                    onChange={(e) => setFormData({ ...formData, acc_line: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Facebook</label>
                  <input
                    type="text"
                    value={formData.acc_facebook}
                    onChange={(e) => setFormData({ ...formData, acc_facebook: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อเล่น</label>
                  <input
                    type="text"
                    value={formData.nick_name_acc}
                    onChange={(e) => setFormData({ ...formData, nick_name_acc: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">ที่อยู่ตามทะเบียนบ้าน</label>
                  <textarea
                    value={formData.acc_address}
                    onChange={(e) => setFormData({ ...formData, acc_address: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                    rows={2}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">ที่อยู่ปัจจุบัน</label>
                  <textarea
                    value={formData.acc_address_now}
                    onChange={(e) => setFormData({ ...formData, acc_address_now: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                    rows={2}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">สถานะ</label>
                  <select
                    value={formData.acc_status}
                    onChange={(e) => setFormData({ ...formData, acc_status: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-orange-500"
                  >
                    <option value={ACCOUNT_STATUS.ACTIVE}>{ACCOUNT_STATUS_LABELS[ACCOUNT_STATUS.ACTIVE]}</option>
                    <option value={ACCOUNT_STATUS.INACTIVE}>{ACCOUNT_STATUS_LABELS[ACCOUNT_STATUS.INACTIVE]}</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-500 text-white hover:bg-orange-600 transition-colors"
                >
                  บันทึก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountManagement;
