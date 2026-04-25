package accountdto



// UpdateRoleRequest ข้อมูลแก้ไขบทบาทของบัญชีพนักงาน
type UpdateRoleRequest struct {
	RoleID uint `json:"role_id" binding:"required"`
}
