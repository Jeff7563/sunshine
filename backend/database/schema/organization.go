package schema

import (
	branchesentities "sunshine/entities/branches"
	companysentities "sunshine/entities/companys"
	departmentsentities "sunshine/entities/departments"
)

// OrganizationEntities ตารางองค์กร/สาขา/แผนก
func OrganizationEntities() []interface{} {
	return []interface{}{
		&branchesentities.Branches_types{},
		&companysentities.Companys{},
		&branchesentities.Branches{},
		&departmentsentities.Departments{},
	}
}
