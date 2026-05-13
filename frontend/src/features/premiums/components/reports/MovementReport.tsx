/**
 * หน้า "รายงานความเคลื่อนไหวสินค้า" (Inventory Movement Report Page)
 * ทำหน้าที่แสดงประวัติการรับ-จ่าย (In/Out) และความเคลื่อนไหวของสต๊อกสินค้าพรีเมียมในช่วงเวลาที่กำหนด
 */
import { useState } from 'react';
import { TbTable } from 'react-icons/tb';

// Import Mock Data & Components
import { MOCK_MOVEMENT_DATA, INITIAL_MOVEMENT_FILTERS } from './mockMovementReportData';
import MovementReportHeader from './components/MovementReportHeader';
import MovementReportFilters from './components/MovementReportFilters';
import MovementReportTable from './components/MovementReportTable';

const MovementReport = () => {
    // --- State สำหรับเก็บค่าตัวกรองข้อมูล (Filter States) ---
    const [filters, setFilters] = useState(INITIAL_MOVEMENT_FILTERS);
    const [option, setOption] = useState('payable');
    const [onlyMovement, setOnlyMovement] = useState(false);
    const [showResult, setShowResult] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-6 py-6 animate-in fade-in duration-500">
            <MovementReportHeader onProcess={() => setShowResult(true)} />

            <MovementReportFilters 
                filters={filters}
                setFilters={setFilters}
                option={option}
                setOption={setOption}
                onlyMovement={onlyMovement}
                setOnlyMovement={setOnlyMovement}
            />

            {showResult ? (
                <MovementReportTable data={MOCK_MOVEMENT_DATA} />
            ) : (
                <div className="mt-8 bg-white rounded-[40px] border border-gray-100 p-16 text-center shadow-sm border-dashed">
                    <div className="max-w-md mx-auto space-y-6">
                        <div className="w-24 h-24 bg-orange-50 rounded-[32px] flex items-center justify-center mx-auto text-orange-200 mb-4 animate-pulse">
                            <TbTable size={48} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800">พร้อมประมวลผลข้อมูล</h3>
                        <p className="text-sm text-gray-400 font-semibold leading-relaxed">กรุณาตรวจสอบเงื่อนไขข้างต้นให้ถูกต้อง จากนั้นกดปุ่ม "ประมวลผล" เพื่อดูประวัติการเคลื่อนไหวของสินค้า</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MovementReport;        <td className="px-8 py-7 text-right text-base font-semibold text-emerald-600">{item.in > 0 ? `+${item.in}` : '-'}</td>
                                        <td className="px-8 py-7 text-right text-base font-semibold text-rose-600">{item.out > 0 ? `-${item.out}` : '-'}</td>
                                        <td className="px-8 py-7 text-right text-xl font-bold text-gray-800">{item.balance}</td>
                                        <td className="px-8 py-7">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-400 group-hover:bg-orange-600 group-hover:text-white transition-all">
                                                    {item.user.charAt(0)}
                                                </div>
                                                <span className="text-sm font-semibold text-gray-600">{item.user}</span>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                        <button className="group flex items-center gap-3 mx-auto px-8 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-400 hover:text-orange-600 hover:border-orange-100 transition-all shadow-sm">
                            ดูประวัติการเคลื่อนไหวเพิ่มเติม (LOAD MORE)
                            <TbChevronDown className="group-hover:translate-y-0.5 transition-transform" />
                        </button>
                    </div>
                </section>
            )}

            {!showResult && (
                <div className="mt-8 bg-white rounded-[40px] border border-gray-100 p-16 text-center shadow-sm border-dashed">
                    <div className="max-w-md mx-auto space-y-6">
                        <div className="w-24 h-24 bg-orange-50 rounded-[32px] flex items-center justify-center mx-auto text-orange-200 mb-4 animate-pulse">
                            <TbTable size={48} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800">พร้อมประมวลผลข้อมูล</h3>
                        <p className="text-sm text-gray-400 font-semibold leading-relaxed">กรุณาตรวจสอบเงื่อนไขข้างต้นให้ถูกต้อง จากนั้นกดปุ่ม "ประมวลผล" เพื่อดูประวัติการเคลื่อนไหวของสินค้า</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MovementReport;
