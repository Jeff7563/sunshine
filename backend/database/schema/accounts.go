package schema

import accountentities "sunshine/entities/accounts"

// AccountEntities ตารางด้านผู้ใช้/สิทธิ์
func AccountEntities() []interface{} {
	return []interface{}{
		&accountentities.Menu{},
		&accountentities.UserMenu{},
		&accountentities.Role{},
		&accountentities.Account{},
	}
}

func AccountHealthEntity() interface{} {
	return &accountentities.Account{}
}
