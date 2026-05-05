import { useEffect, useMemo, useState } from 'react';
import { TbEdit, TbHome, TbPlus, TbTrash, TbX } from 'react-icons/tb';
import { FaListUl } from 'react-icons/fa6';
import Swal from 'sweetalert2';

import FormInput from '../../../shared/components/FormInput';
import FormSection from '../../../shared/components/FormSection';
import SearchFilter from '../../../shared/components/SearchFilter';
import { filterItems } from '../../../shared/utils/filterUtils';
import { useResidentialTypes } from '../hooks/useResidentialTypes';
import { residentialTypesApi } from '../services/residentialTypesApi';
import type { ResidentialTypeFormData, ResidentialTypeItem } from '../types';

const defaultFormData: ResidentialTypeFormData = {
	residential_type_code: '',
	residential_type_description: '',
	score: '',
};

const ResidentialTypesPage = () => {
	const { data, loading, error } = useResidentialTypes();
	const [items, setItems] = useState<ResidentialTypeItem[]>([]);
	const [showForm, setShowForm] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [formData, setFormData] = useState<ResidentialTypeFormData>(defaultFormData);
	const [searchTerm, setSearchTerm] = useState('');

	const filteredItems = useMemo(
		() =>
			filterItems({
				items,
				searchTerm,
				searchFields: ['residential_type_code', 'residential_type_description', 'score'],
			}),
		[items, searchTerm]
	);

	useEffect(() => {
		if (!data.length) return;

		setItems((prev) => {
			if (prev.length > 0) return prev;
			return data;
		});
	}, [data]);

	const validateForm = () => {
		if (!formData.residential_type_code.trim() || !formData.residential_type_description.trim()) {
			Swal.fire({
				icon: 'warning',
				title: 'ข้อมูลไม่ครบถ้วน',
				text: 'กรุณากรอกรหัสลักษณะที่อยู่และคำอธิบายลักษณะที่อยู่อาศัย',
				confirmButtonColor: '#f97316',
			});
			return false;
		}

		if (formData.score === '' || Number.isNaN(Number(formData.score))) {
			Swal.fire({
				icon: 'warning',
				title: 'ข้อมูลไม่ครบถ้วน',
				text: 'กรุณากรอกคะแนนลักษณะที่อยู่อาศัย',
				confirmButtonColor: '#f97316',
			});
			return false;
		}

		return true;
	};

	const resetForm = () => {
		setFormData(defaultFormData);
		setEditingId(null);
		setShowForm(false);
	};

	const handleSubmit = async () => {
		if (!validateForm()) return;

		const payload: ResidentialTypeFormData = {
			residential_type_code: formData.residential_type_code.trim(),
			residential_type_description: formData.residential_type_description.trim(),
			score: Number(formData.score),
		};

		try {
			if (editingId !== null) {
				const updated = await residentialTypesApi.update(editingId, payload);
				setItems((prev) =>
					prev.map((item) => (item.residential_type_code === editingId ? updated : item))
				);
			} else {
				const created = await residentialTypesApi.create(payload);
				setItems((prev) => [...prev, created]);
			}

			Swal.fire({
				icon: 'success',
				title: editingId !== null ? 'อัพเดตสำเร็จ' : 'บันทึกสำเร็จ',
				text:
					editingId !== null
						? 'ข้อมูลลักษณะที่อยู่อาศัยถูกอัพเดตเรียบร้อยแล้ว'
						: 'ข้อมูลลักษณะที่อยู่อาศัยถูกบันทึกเรียบร้อยแล้ว',
				confirmButtonColor: '#f97316',
			});

			resetForm();
		} catch (err) {
			console.error('Error saving residential type:', err);
			Swal.fire({
				icon: 'error',
				title: 'บันทึกไม่สำเร็จ',
				text: 'ไม่สามารถบันทึกข้อมูลลักษณะที่อยู่อาศัยได้',
				confirmButtonColor: '#f97316',
			});
		}
	};

	const handleEdit = (item: ResidentialTypeItem) => {
		setEditingId(item.residential_type_code);
		setFormData({
			residential_type_code: item.residential_type_code,
			residential_type_description: item.residential_type_description,
			score: item.score,
		});
		setShowForm(true);
		document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' });
	};

	const handleDelete = (residentialTypeCode: string) => {
		Swal.fire({
			title: 'ยืนยันการลบ',
			text: 'คุณแน่ใจหรือไม่ที่จะลบข้อมูลนี้?',
			icon: 'question',
			showCancelButton: true,
			confirmButtonColor: '#ef4444',
			cancelButtonColor: '#6b7280',
			confirmButtonText: 'ลบ',
			cancelButtonText: 'ยกเลิก',
		}).then(async (result) => {
			if (result.isConfirmed) {
				try {
					await residentialTypesApi.delete(residentialTypeCode);
					setItems((prev) =>
						prev.filter((item) => item.residential_type_code !== residentialTypeCode)
					);
					Swal.fire({
						icon: 'success',
						title: 'ลบสำเร็จ',
						text: 'ข้อมูลลักษณะที่อยู่อาศัยถูกลบเรียบร้อยแล้ว',
						confirmButtonColor: '#f97316',
					});
				} catch (err) {
					console.error('Error deleting residential type:', err);
					Swal.fire({
						icon: 'error',
						title: 'ลบไม่สำเร็จ',
						text: 'ไม่สามารถลบข้อมูลลักษณะที่อยู่อาศัยได้',
						confirmButtonColor: '#f97316',
					});
				}
			}
		});
	};

	return (
		<div className="space-y-6">
			{!showForm && editingId === null && (
				<div className="flex justify-end">
					<button
						onClick={() => setShowForm(true)}
						className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
					>
						<TbPlus className="w-4 h-4" />
						เพิ่มข้อมูล
					</button>
				</div>
			)}

			{(showForm || editingId !== null) && (
				<FormSection
					id="form-section"
					title={editingId !== null ? 'แก้ไขข้อมูลลักษณะที่อยู่อาศัย' : 'เพิ่มข้อมูลลักษณะที่อยู่อาศัยใหม่'}
					icon={TbHome}
				>
					<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
						<FormInput
							label="รหัสลักษณะที่อยู่"
							placeholder="ระบุรหัสลักษณะที่อยู่"
							value={formData.residential_type_code}
							onChange={(value) =>
								setFormData({ ...formData, residential_type_code: String(value) })
							}
							required
						/>
						<FormInput
							label="คำอธิบายลักษณะที่อยู่อาศัย"
							placeholder="ระบุคำอธิบายลักษณะที่อยู่อาศัย"
							value={formData.residential_type_description}
							onChange={(value) =>
								setFormData({ ...formData, residential_type_description: String(value) })
							}
							required
						/>
						<FormInput
							label="คะแนน"
							placeholder="ระบุคะแนน"
							type="number"
							value={formData.score}
							onChange={(value) => setFormData({ ...formData, score: value as number | '' })}
							required
						/>
					</div>

					<div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
						<button
							onClick={handleSubmit}
							className="flex items-center gap-2 bg-orangeUKH text-white px-6 py-2.5 rounded-lg text-sm font-semibold shadow-md hover:shadow-lg hover:opacity-90 active:scale-95 transition-all"
						>
							{editingId !== null ? 'บันทึกการแก้ไข' : 'บันทึกข้อมูล'}
						</button>
						<button
							onClick={resetForm}
							className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 active:scale-95 transition-all"
						>
							<TbX className="w-4 h-4" />
							ยกเลิก
						</button>
					</div>
				</FormSection>
			)}

			<section className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
				<div className="bg-gray-950 px-6 py-4 flex items-center justify-between">
					<div className="flex items-center gap-3">
						<div className="w-1.5 h-6 bg-orange-500 rounded-full" />
						<h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
							<FaListUl className="text-orange-400 w-3.5 h-3.5" />
							รายการข้อมูลลักษณะที่อยู่อาศัย
						</h3>
					</div>
					<span className="text-white text-xs font-bold">{filteredItems.length} รายการ</span>
				</div>
				<div className="px-6 py-3 bg-orange-50/20 border-b border-orange-100 flex items-center justify-end">
					<div className="w-72">
						<SearchFilter
							value={searchTerm}
							onChange={setSearchTerm}
							placeholder="ค้นหารหัส, คำอธิบาย, คะแนน..."
						/>
					</div>
				</div>

				{loading && (
					<div className="flex items-center justify-center py-12">
						<div className="w-6 h-6 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
						<span className="ml-3 text-sm text-gray-500">กำลังโหลดข้อมูล...</span>
					</div>
				)}

				{error && (
					<div className="mx-6 my-4 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
						{error}
					</div>
				)}

				{!loading && !error && (
					<div className="overflow-x-auto">
						<table className="w-full">
							<thead>
								<tr className="bg-gray-50 border-b border-gray-200">
									<th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
										รหัสลักษณะที่อยู่
									</th>
									<th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
										คำอธิบายลักษณะที่อยู่อาศัย
									</th>
									<th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
										คะแนน
									</th>
									<th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
										จัดการ
									</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-gray-100">
								{filteredItems.length === 0 ? (
									<tr>
										<td colSpan={4} className="px-6 py-8 text-center text-gray-400">
											{searchTerm ? 'ไม่พบข้อมูลที่ค้นหา' : 'ไม่พบข้อมูล'}
										</td>
									</tr>
								) : (
									filteredItems.map((item) => (
										<tr
											key={item.residential_type_code}
											className="hover:bg-gray-50/70 transition-colors"
										>
											<td className="px-4 py-4 text-sm text-gray-700">{item.residential_type_code}</td>
											<td className="px-4 py-4 text-sm text-gray-700">
												{item.residential_type_description}
											</td>
											<td className="px-4 py-4 text-sm text-gray-700">{item.score}</td>
											<td className="px-4 py-4">
												<div className="flex items-center justify-center gap-2">
													<button
														onClick={() => handleEdit(item)}
														className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
														title="แก้ไข"
													>
														<TbEdit className="w-4 h-4" />
													</button>
													<button
														onClick={() => handleDelete(item.residential_type_code)}
														className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
														title="ลบ"
													>
														<TbTrash className="w-4 h-4" />
													</button>
												</div>
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				)}
			</section>
		</div>
	);
};

export default ResidentialTypesPage;
