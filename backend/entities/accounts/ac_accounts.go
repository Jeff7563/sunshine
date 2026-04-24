package accounts



type Account struct {
	AccID          int    `gorm:"column:AccID;primaryKey" json:"acc_id"`
	GroupComID_acc int    `gorm:"column:GroupComID_acc" json:"group_com_id_acc"`
	BranchID       int    `gorm:"column:BranchID" json:"branch_id"`
	PositionID     int    `gorm:"column:PositionID" json:"position_id"`
	DepID          int    `gorm:"column:DepID" json:"dep_id"`
	AccUser        string `gorm:"column:AccUser" json:"acc_user"`

	RoleID *uint `gorm:"column:RoleID" json:"role_id"`
	Role   *Role `gorm:"foreignKey:RoleID" json:"role,omitempty"`
}

func (Account) TableName() string {
	return "ac_account"
}
