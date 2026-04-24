package accounts



type Account struct {
	AccID          int       `gorm:"column:AccID;primaryKey" json:"acc_id"`
	GroupComID_acc int       `gorm:"column:GroupComID_acc" json:"group_com_id_acc"`
	BranchID       int       `gorm:"column:BranchID" json:"branch_id"`
	PositionID     int       `gorm:"column:PositionID" json:"position_id"`
	DepID          int       `gorm:"column:DepID" json:"dep_id"`
	AccUser        string    `gorm:"column:AccUser" json:"acc_user"`
	
	// ฟิลด์สำหรับแสดงผลและ Logic (ดึงจาก MySQL)
	AccPass        string    `gorm:"column:AccPass" json:"-"`
	AccFname       string    `gorm:"column:AccFname" json:"acc_fname"`
	AccLname       string    `gorm:"column:AccLname" json:"acc_lname"`
	NickName_acc   string    `gorm:"column:NickName_acc" json:"nick_name_acc"`
	AccStatus      string    `gorm:"column:AccStatus" json:"acc_status"`
	AccDuty        string    `gorm:"column:AccDuty" json:"acc_duty"`
	AccTel         string    `gorm:"column:AccTel" json:"acc_tel"`
	Email          string    `gorm:"column:Email" json:"email"`

	RoleID *uint `json:"role_id"`
	Role   *Role `gorm:"foreignKey:RoleID" json:"role,omitempty"`
}

func (Account) TableName() string {
	return "account"
}

// PGAccount สำหรับบันทึกลง Postgres (เก็บแค่ที่จำเป็น)
type PGAccount struct {
	AccID          int    `gorm:"column:AccID;primaryKey"`
	AccUser        string `gorm:"column:AccUser"`
	GroupComID_acc int    `gorm:"column:GroupComID_acc"`
	BranchID       int    `gorm:"column:BranchID"`
	PositionID     int    `gorm:"column:PositionID"`
	DepID          int    `gorm:"column:DepID"`
	RoleID         *uint  `gorm:"column:RoleID"`
	Role           *Role  `gorm:"foreignKey:RoleID"` // สำหรับ Migration สร้าง FK
}

func (PGAccount) TableName() string {
	return "ac_account"
}
