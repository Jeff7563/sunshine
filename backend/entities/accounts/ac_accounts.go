package accounts

import (
	"time"
)

type Account struct {
	AccID          int       `gorm:"column:AccID;primaryKey" json:"acc_id"`
	GroupComID_acc int       `gorm:"column:GroupComID_acc" json:"group_com_id_acc"`
	BranchID       int       `gorm:"column:BranchID" json:"branch_id"`
	PositionID     int       `gorm:"column:PositionID" json:"position_id"`
	DepID          int       `gorm:"column:DepID" json:"dep_id"`
	AccStatus      string    `gorm:"column:AccStatus" json:"acc_status"`
	UkhID          int       `gorm:"column:UkhID" json:"ukh_id"`
	IDCard         string    `gorm:"column:IDCard" json:"id_card"`
	AccUser        string    `gorm:"column:AccUser" json:"acc_user"`
	AccPass        string    `gorm:"column:AccPass" json:"-"`
	AccSex         string    `gorm:"column:AccSex" json:"acc_sex"`
	PreName_acc    int       `gorm:"column:PreName_acc" json:"pre_name_acc"`
	AccFname       string    `gorm:"column:AccFname" json:"acc_fname"`
	AccLname       string    `gorm:"column:AccLname" json:"acc_lname"`
	NickName_acc   string    `gorm:"column:NickName_acc" json:"nick_name_acc"`
	AccDuty        string    `gorm:"column:AccDuty" json:"acc_duty"`
	AccTel         string    `gorm:"column:AccTel" json:"acc_tel"`
	AccLine        string    `gorm:"column:AccLine" json:"acc_line"`
	AccFacebook    string    `gorm:"column:AccFacebook" json:"acc_facebook"`
	AccPicShowName string    `gorm:"column:AccPicShowName" json:"acc_pic_show_name"`
	AccPicPath     string    `gorm:"column:AccPicPath" json:"acc_pic_path"`
	AccAddress     string    `gorm:"column:AccAddress" json:"acc_address"`
	AccAddressNow  string    `gorm:"column:AccAddressNow" json:"acc_address_now"`
	AccStart       time.Time `gorm:"column:AccStart" json:"acc_start"`
	AccEnd         time.Time `gorm:"column:AccEnd" json:"acc_end"`
	OnOff          string    `gorm:"column:OnOff" json:"on_off"`
	OffStatus      string    `gorm:"column:OffStatus" json:"off_status"`
	Email          string    `gorm:"column:Email" json:"email"`
	PdpaAcc        int       `gorm:"column:pdpa_acc" json:"pdpa_acc"`
	SignatureAcc   string    `gorm:"column:Signature_acc" json:"signature_acc"`
	BankIDAcc      string    `gorm:"column:BankID_acc" json:"bank_id_acc"`
	BankNameAcc    string    `gorm:"column:BankName_acc" json:"bank_name_acc"`

	RoleID *uint `gorm:"column:RoleID" json:"role_id"`
	Role   *Role `gorm:"foreignKey:RoleID" json:"role,omitempty"`

	UpdatePassDate *time.Time `gorm:"column:UpdatePassDate" json:"update_pass_date"`
}

func (Account) TableName() string {
	return "ac_account"
}
