package schema

import (
	branchesentities "sunshine/entities/branches"
	companysentities "sunshine/entities/companys"
	departmentsentities "sunshine/entities/departments"
)

// OrganizationEntities ตารางองค์กร/สาขา/แผนก
func OrganizationEntities() []interface{} {
	return []interface{}{
		&companysentities.Companys{},
		&branchesentities.Branches{},
		&branchesentities.Branches_types{},
		&departmentsentities.Departments{},
	}
}
