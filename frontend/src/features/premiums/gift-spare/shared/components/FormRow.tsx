/**
 * คอมโพเนนต์ส่วนกลาง: ฟอร์มแถว (FormRow)
 * ใช้สำหรับแสดง Label และช่องกรอกข้อมูลแนวนอน รองรับไอคอนค้นหาแบบคลิกได้
 */
export const FormRow = ({ label, icon: Icon, onIconClick, children }: any) => (
    <div className="flex items-center gap-3 group min-w-0">
        <div className="w-28 flex flex-col items-end gap-0.5 shrink-0">
            <span className="text-sm font-semibold text-slate-700 transition-colors group-focus-within:text-primary-500 text-right leading-tight">{label}</span>
        </div>
        <div className="flex-1 relative min-w-0">
            {children}
            {Icon && (
                onIconClick ? (
                    <button> 
                        type="button" 
                        onClick={onIconClick}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary-100 text-primary-600 hover:bg-primary-200 rounded-xl transition-all"
                        
                        <Icon size={18} />
                    </button>
                ) : (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary-500 transition-colors pointer-events-none">
                        <Icon size={16} />
                    </div>
                )
            )}
        </div>
    </div>
);
