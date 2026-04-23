package stock

import (
	base "sunshine/entities/base"
	branchesentities "sunshine/entities/branches"
	"time"
)

// RepairJob งานซ่อม (PK: job_id, FK: branch_id, staff_id, mechanic_id)
type RepairJob struct {
	JobID         int                        `gorm:"column:job_id;primaryKey;autoIncrement" json:"job_id"` // PK -> st_repair_jobs.job_id
	JobNo         string                     `gorm:"column:job_no;size:100;uniqueIndex" json:"job_no"`
	RecordDate    time.Time                  `gorm:"column:record_date" json:"record_date"`
	BranchID      uint                       `gorm:"column:branch_id;not null;foreignKey:BranchID;references:BranchID" json:"branch_id"` // FK -> branches.BranchID (must be uint to match Branches.BranchID type)
	Branch        *branchesentities.Branches `gorm:"foreignKey:BranchID;references:BranchID" json:"branch,omitempty"`
	StaffID       int                        `gorm:"column:staff_id" json:"staff_id"`       // FK -> ac_accounts.AccID
	MechanicID    int                        `gorm:"column:mechanic_id" json:"mechanic_id"` // FK -> ac_accounts.AccID
	ChassisNumber string                     `gorm:"column:chassis_number;size:255;index" json:"chassis_number"`
	CurrentStatus string                     `gorm:"column:current_status;size:100" json:"current_status"`

	base.AuditModel
}

func (RepairJob) TableName() string {
	return "st_repair_jobs"
}
