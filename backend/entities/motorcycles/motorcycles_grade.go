package entities

// motorcycles_grade แทนข้อมูลเกรดของมอเตอร์ไซค์ในระบบ (ตาราง motorcycles_grade ในฐานข้อมูล)

import base "sunshine/entities/base"

type MotorcyclesGrade struct {
	GradeID   int    `gorm:"column:GradeID;primaryKey" json:"grade_id"` // รหัสเกรดมอเตอร์ไซค์
	GradeName string `gorm:"column:GradeName" json:"grade_name"`        // ชื่อเกรดมอเตอร์ไซค์
	base.AuditModel
}

// TableName กำหนดชื่อตาราง
func (MotorcyclesGrade) TableName() string {
	return "mt_motorcycles_grade"
}
