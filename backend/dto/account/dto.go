package accountdto

// UpdateProfileRequest ข้อมูลแก้ไขสลิปเงินเดือนเบื้องต้น / ข้อมูลส่วนตัว
type UpdateProfileRequest struct {
	Tel        string `json:"tel"`
	Email      string `json:"email"`
	Line       string `json:"line"`
	Facebook   string `json:"facebook"`
	NickName   string `json:"nick_name"`
	Address    string `json:"address"`
	AddressNow string `json:"address_now"`
}

// UpdateRoleRequest ข้อมูลแก้ไขบทบาทของบัญชีพนักงาน
type UpdateRoleRequest struct {
	RoleID uint `json:"role_id" binding:"required"`
}
